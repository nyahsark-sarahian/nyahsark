import {readBodyLimited} from './body.js';
import {sha256Hex, opaqueId, timingSafeEqualHex} from './bytes.js';
import {assertPasswordCandidate} from './bootstrap.js';
import {DEMO_EMAIL, isReadOnly, JSON_BODY_LIMIT, roleHas, SWITCHES, SYNTHETIC_LABEL, UPLOAD_LIMIT, WEBHOOK_BODY_LIMIT} from './constants.js';
import {appendAudit} from './audit.js';
import {mapError} from './errors.js';
import {HttpError} from './errors.js';
import {evaluateAdverseAction, evaluateSignature} from './gates.js';
import {acceptIdentityWebhook, createIdentitySession} from './identity.js';
import {adminHtml, applicantHtml, css, publicHtml, script, teamHtml} from './pages.js';
import {rankForPackage, storeRecommendation, suggestSkills} from './routing.js';
import {blindIndex, unseal} from './seal.js';
import {assertBootstrapOpen, bindSessionAuthority, createAdminProfile, issueSession, issueSyntheticApplicant, privilegeReady, readSession, revokeProfileSessions} from './sessions.js';
import {issueDownload, storeUpload} from './uploads.js';
import {createDraft, loadApplication, patchDraft, projectApplication, queueNotice, recordConsents, transition} from './workflow.js';
import {addDeliverable, addSandboxMember, commentOnTask, createSandboxTeam, membership, placeBlockedAssignment, reviewDeliverable, revokeMember, updatePackage} from './work.js';

const SECURITY = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Cross-Origin-Resource-Policy': 'same-origin'
};

function json(body, status, correlation) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {...SECURITY, 'content-type': 'application/json; charset=utf-8', 'x-correlation-id': correlation}
  });
}

function html(body, correlation) {
  return new Response(body, {status: 200, headers: {...SECURITY, 'content-type': 'text/html; charset=utf-8', 'x-correlation-id': correlation}});
}

function text(body, type, correlation) {
  return new Response(body, {status: 200, headers: {...SECURITY, 'content-type': type, 'x-correlation-id': correlation}});
}

async function readJson(request) {
  const type = request.headers.get('content-type') || '';
  if (!type.toLowerCase().startsWith('application/json')) throw new HttpError(415, 'unsupported_media');
  const raw = new TextDecoder().decode(await readBodyLimited(request, JSON_BODY_LIMIT));
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'invalid_request');
    return value;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'invalid_request');
  }
}

function originOf(env) {
  return env.CONTRIBUTOR_ORIGIN || 'http://127.0.0.1:8787';
}

function requireBrowserMutation(request, env) {
  if (request.headers.get('origin') !== originOf(env)) throw new HttpError(403, 'origin_rejected');
  if (request.headers.get('x-requested-by') !== 'nyahsark-contribute') throw new HttpError(403, 'origin_rejected');
}

function bearer(request) {
  return request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{8,200})$/)?.[1] || '';
}

function requireRecent(session, profile) {
  if (!privilegeReady(profile)) {
    if (profile.must_change_password === 1) throw new HttpError(403, 'password_change_required');
    if (profile.mfa_confirmed !== 1 || session.assurance !== 'aal2_totp') throw new HttpError(403, 'mfa_required');
    if (profile.recovery_confirmed !== 1) throw new HttpError(403, 'recovery_required');
    throw new HttpError(403, 'notice_required');
  }
  if (session.assurance !== 'aal2_totp') throw new HttpError(403, 'mfa_required');
  if (!session.recent) throw new HttpError(403, 'recent_auth_required');
}

function assertPasswordProof(proof, expected) {
  if (!proof || proof.accepted !== true || proof.storedPassword !== false || proof.remoteAccountChanged !== false || proof.localOnly !== true) {
    throw new HttpError(409, 'provider_unavailable');
  }
  for (const field of ['password', 'nextPassword', 'temporaryPassword', 'hash', 'passwordHash']) {
    if (Object.hasOwn(proof, field)) throw new HttpError(409, 'provider_unavailable');
  }
  if (proof.operation !== 'password_change' || proof.provider !== 'local_test_double') throw new HttpError(409, 'provider_mismatch');
  if (proof.profileId !== expected.profileId || proof.subject !== expected.subject) throw new HttpError(409, 'provider_mismatch');
  if (typeof proof.transactionId !== 'string' || !/^[A-Za-z0-9_-]{8,80}$/.test(proof.transactionId)) {
    throw new HttpError(409, 'provider_mismatch');
  }
}

async function proofMatches(provided, expected) {
  return timingSafeEqualHex(await sha256Hex(provided), await sha256Hex(expected));
}

async function commitAs(database, actorKey, route, key, status, produce, now, correlation) {
  const saved = await database.transaction(async () => {
    if (key) {
      const prior = database.get('SELECT response_json FROM idempotency_keys WHERE actor_key = ? AND route = ? AND idempotency_key = ?', [actorKey, route, key]);
      if (prior) return {status: 200, body: JSON.parse(prior.response_json)};
    }
    const body = await produce();
    if (key) {
      database.run('INSERT INTO idempotency_keys(id, actor_key, route, idempotency_key, response_json, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
        opaqueId('idm'), actorKey, route, key, JSON.stringify(body), now()
      ]);
    }
    return {status, body};
  });
  return json(saved.body, saved.status, correlation);
}

export function createContributorApp({db, env, ports = {}}) {
  const objectStore = new Map();
  const outbox = [];
  const hits = new Map();
  const limit = Number(env.LOCAL_RATE_LIMIT || 60);
  const now = ports.now || (() => new Date().toISOString());
  const passwordPort = ports.password || {
    async change() {
      return {accepted: false, storedPassword: false, remoteAccountChanged: false, localOnly: true};
    }
  };
  const mfaPort = ports.mfa || {async verify() { return {verified: false, seedStored: false}; }};
  const recoveryPort = ports.recovery || {async confirm() { return {confirmed: false, codesStored: false}; }};

  function limited(key, nowMs) {
    const stamps = (hits.get(key) || []).filter((stamp) => nowMs - stamp < 60_000);
    if (stamps.length >= limit) return false;
    stamps.push(nowMs);
    hits.set(key, stamps);
    return true;
  }

  async function audit(session, action, resourceType, resourceId, outcome, reasonCode, correlation) {
    await appendAudit(db, env, {
      createdAt: now(), actorType: session?.actor_type || 'anonymous', actorId: session?.subject || 'anonymous',
      action, resourceType, resourceId, outcome, reasonCode, assurance: session?.assurance || 'none', correlationId: correlation
    });
  }

  async function fetch(request) {
    const url = new URL(request.url);
    const correlation = request.headers.get('x-correlation-id') || opaqueId('cor');
    try {
      if (!limited(`${request.method}:${url.pathname}:${bearer(request).slice(0, 12) || 'anon'}`, Date.now())) {
        return json({error: 'Request could not be completed', code: 'rate_limited'}, 429, correlation);
      }
      if (request.method === 'GET' && url.pathname === '/contribute') return html(publicHtml, correlation);
      if (request.method === 'GET' && url.pathname === '/contribute/applicant') return html(applicantHtml, correlation);
      if (request.method === 'GET' && url.pathname === '/contribute/admin') return html(adminHtml, correlation);
      if (request.method === 'GET' && url.pathname === '/contribute/team') return html(teamHtml, correlation);
      if (request.method === 'GET' && url.pathname === '/contribute/app.css') return text(css, 'text/css; charset=utf-8', correlation);
      if (request.method === 'GET' && url.pathname === '/contribute/app.js') return text(script, 'text/javascript; charset=utf-8', correlation);
      if (request.method === 'GET' && url.pathname === '/api/contributor/health') {
        return json({mode: SWITCHES.EXECUTION_MODE, switches: SWITCHES, label: SYNTHETIC_LABEL, remoteCalls: false}, 200, correlation);
      }
      if (request.method === 'GET' && url.pathname === '/api/public/opportunities') {
        const skills = db.all('SELECT id, label FROM skills ORDER BY id');
        return json({skills, assignmentOpen: false, classification: 'pending_legal_review'}, 200, correlation);
      }
      const mutating = !['GET', 'HEAD'].includes(request.method);
      const webhook = url.pathname.startsWith('/api/providers/');
      if (mutating && !webhook) requireBrowserMutation(request, env);
      if (request.method === 'POST' && url.pathname === '/api/providers/identity/webhook') {
        const raw = new TextDecoder().decode(await readBodyLimited(request, WEBHOOK_BODY_LIMIT));
        const result = await acceptIdentityWebhook(db, env, raw, {
          timestamp: request.headers.get('x-provider-timestamp'),
          signature: request.headers.get('x-provider-signature')
        }, now);
        return json(result, 200, correlation);
      }
      if (request.method === 'POST' && ['/api/providers/signature/webhook', '/api/providers/background/webhook', '/api/providers/malware-scan/webhook'].includes(url.pathname)) {
        await readBodyLimited(request, WEBHOOK_BODY_LIMIT);
        throw new HttpError(409, 'provider_disabled');
      }
      if (request.method === 'POST' && url.pathname === '/api/local/synthetic-application') {
        if (env.LOCAL_SYNTHETIC_DEMO !== 'yes') throw new HttpError(404, 'not_found');
        const body = await readJson(request);
        if (body.email !== DEMO_EMAIL || body.confirmSynthetic !== true) throw new HttpError(403, 'registration_closed');
        const issued = await db.transaction(async () => {
          const index = await blindIndex(env, 'applicant_contacts', DEMO_EMAIL);
          let contact = db.get('SELECT applicant_id FROM applicant_contacts WHERE email_blind_index = ?', [index]);
          let token;
          let applicantId;
          if (!contact) {
            const created = await issueSyntheticApplicant(db, env, DEMO_EMAIL, now);
            applicantId = created.applicantId;
            token = created.token;
          } else {
            applicantId = contact.applicant_id;
            const applicant = db.get('SELECT provider_subject FROM applicants WHERE id = ?', [applicantId]);
            token = await issueSession(db, {actorType: 'applicant', subject: applicant.provider_subject, applicantId, role: 'applicant', assurance: 'email_session', purpose: 'applicant_access', authTime: now(), now: now()});
          }
          const application = await createDraft(db, env, {applicantId, now: now()});
          if (Array.isArray(body.consents) && body.consents.length) recordConsents(db, loadApplication(db, application.id), body.consents, now());
          if (body.adultConfirmed === true || body.jurisdiction || body.motivation) {
            await patchDraft(db, env, loadApplication(db, application.id), {...body, now: now()});
          }
          queueNotice(db, applicantId, now());
          return {applicationId: application.id, token};
        });
        return json({synthetic: true, label: SYNTHETIC_LABEL, applicationId: issued.applicationId, session: issued.token, realVerification: false}, 201, correlation);
      }

      if (request.method === 'POST' && (url.pathname === '/api/local/system/email-verified' || url.pathname === '/api/local/system/notices-presented')) {
        if (env.EXECUTION_ENVIRONMENT !== 'local' || SWITCHES.EXECUTION_MODE !== 'LOCAL_BUILD_AND_TEST_ONLY' || SWITCHES.ALLOW_PUBLIC_REGISTRATION) {
          throw new HttpError(404, 'not_found');
        }
        const expectedProof = env.LOCAL_SYSTEM_PROOF || '';
        const providedProof = request.headers.get('x-local-system-proof') || '';
        if (!expectedProof || !await proofMatches(providedProof, expectedProof)) throw new HttpError(404, 'not_found');
        const body = await readJson(request);
        const target = url.pathname.endsWith('/email-verified') ? 'email_verified' : 'notices_presented';
        if (body.to !== undefined && body.to !== target) throw new HttpError(409, 'illegal_transition');
        const systemIdem = request.headers.get('idempotency-key');
        if (!systemIdem || !/^[A-Za-z0-9_-]{8,80}$/.test(systemIdem)) throw new HttpError(400, 'idempotency_required');
        return await commitAs(db, 'local_system', `${request.method} ${url.pathname}`, systemIdem, 200, async () => {
          const updated = await transition(db, {
            applicationId: body.applicationId,
            to: target,
            expectedVersion: body.expectedVersion,
            actorRole: 'system',
            actorId: 'local_system',
            reasonCode: target,
            now: now(),
            correlationId: correlation,
            idempotencyKey: systemIdem
          });
          return {state: updated.state, version: updated.version, synthetic: true, realVerification: false};
        }, now, correlation);
      }

      const session = bindSessionAuthority(db, await readSession(db, bearer(request), now()));
      if (url.pathname.startsWith('/api/applicant') || url.pathname === '/api/applications') {
        if (session.actor_type !== 'applicant' || session.role !== 'applicant') throw new HttpError(403, 'forbidden');
      }
      if (url.pathname.startsWith('/api/admin') && (session.actor_type !== 'admin' || !session.profile_id)) {
        throw new HttpError(403, 'forbidden');
      }
      const idem = request.headers.get('idempotency-key');
      if (mutating && request.method !== 'GET') {
        if (!idem || !/^[A-Za-z0-9_-]{8,80}$/.test(idem)) throw new HttpError(400, 'idempotency_required');
        const prior = db.get('SELECT response_json FROM idempotency_keys WHERE actor_key = ? AND route = ? AND idempotency_key = ?', [session.subject, `${request.method} ${url.pathname}`, idem]);
        if (prior) return json(JSON.parse(prior.response_json), 200, correlation);
      }
      const profile = session.profile_id ? db.get('SELECT * FROM admin_profiles WHERE id = ?', [session.profile_id]) : null;
      const commit = (status, produce) => commitAs(db, session.subject, `${request.method} ${url.pathname}`, idem, status, produce, now, correlation);

      if (session.actor_type === 'admin' && profile && !url.pathname.startsWith('/api/admin/bootstrap') && url.pathname !== '/api/admin/session/sign-out') {
        requireRecent(session, profile);
      }

      if (request.method === 'POST' && url.pathname === '/api/admin/session/sign-out') {
        return await commit(200, async () => {
          db.run('UPDATE local_auth_sessions SET revoked = 1, use_count = use_count + 1 WHERE id = ?', [session.id]);
          await audit(session, 'sign_out', 'session', session.id, 'ok', 'revoked', correlation);
          return {signedOut: true};
        });
      }
      if (request.method === 'GET' && url.pathname === '/api/admin/bootstrap/status') {
        return json({mustChangePassword: profile?.must_change_password === 1, mfa: profile?.mfa_confirmed === 1, recovery: profile?.recovery_confirmed === 1, notice: profile?.security_notice_ack === 1, closed: profile?.bootstrap_closed === 1, privileged: privilegeReady(profile)}, 200, correlation);
      }
      if (request.method === 'POST' && url.pathname === '/api/admin/bootstrap/password') {
        const body = await readJson(request);
        assertBootstrapOpen(session, profile, 'bootstrap_password');
        if (profile.must_change_password !== 1) throw new HttpError(409, 'bootstrap_step');
        assertPasswordCandidate(body.nextPassword);
        const proof = await passwordPort.change({
          profileId: profile.id, subject: session.subject, nextPassword: body.nextPassword, operation: 'password_change'
        });
        assertPasswordProof(proof, {profileId: profile.id, subject: session.subject});
        return await commit(200, async () => {
          const current = db.get('SELECT must_change_password, bootstrap_closed FROM admin_profiles WHERE id = ?', [profile.id]);
          if (!current || current.must_change_password !== 1 || current.bootstrap_closed === 1) throw new HttpError(409, 'bootstrap_step');
          const consumed = db.run('UPDATE local_auth_sessions SET revoked = 1, use_count = use_count + 1 WHERE id = ? AND revoked = 0 AND use_count = 0', [session.id]);
          if (consumed.changes !== 1) throw new HttpError(401, 'unauthorized');
          revokeProfileSessions(db, profile.id);
          db.run('UPDATE admin_profiles SET must_change_password = 0, updated_at = ? WHERE id = ?', [now(), profile.id]);
          const token = await issueSession(db, {
            actorType: 'admin', subject: session.subject, profileId: profile.id, role: session.role,
            assurance: 'aal1_password', purpose: 'bootstrap_mfa', authTime: now(), now: now()
          });
          await audit(session, 'password_change', 'admin_profile', profile.id, 'ok', 'provider_accepted', correlation);
          return {mustChangePassword: false, session: token, passwordStoredLocally: false, providerTransaction: proof.transactionId, remoteAccountCreated: false};
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/admin/bootstrap/mfa') {
        assertBootstrapOpen(session, profile, 'bootstrap_mfa');
        if (profile.must_change_password !== 0 || profile.mfa_confirmed !== 0) throw new HttpError(409, 'bootstrap_step');
        const verified = await mfaPort.verify(session.subject);
        if (!verified?.verified || verified.seedStored || verified.remoteAccountChanged === true) throw new HttpError(409, 'mfa_required');
        return await commit(200, async () => {
          db.run('UPDATE admin_profiles SET mfa_confirmed = 1, updated_at = ? WHERE id = ?', [now(), profile.id]);
          const consumed = db.run('UPDATE local_auth_sessions SET revoked = 1, use_count = use_count + 1 WHERE id = ? AND revoked = 0 AND use_count = 0', [session.id]);
          if (consumed.changes !== 1) throw new HttpError(401, 'unauthorized');
          revokeProfileSessions(db, profile.id);
          const token = await issueSession(db, {
            actorType: 'admin', subject: session.subject, profileId: profile.id, role: session.role,
            assurance: 'aal2_totp', purpose: 'bootstrap_recovery', authTime: now(), now: now()
          });
          await audit(session, 'mfa_confirm', 'admin_profile', profile.id, 'ok', 'provider_confirmed', correlation);
          return {mfa: true, seedStoredLocally: false, session: token};
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/admin/bootstrap/recovery') {
        assertBootstrapOpen(session, profile, 'bootstrap_recovery');
        if (profile.mfa_confirmed !== 1 || profile.recovery_confirmed !== 0) throw new HttpError(409, 'bootstrap_step');
        const confirmed = await recoveryPort.confirm(session.subject);
        if (!confirmed?.confirmed || confirmed.codesStored || confirmed.remoteAccountChanged === true) throw new HttpError(409, 'recovery_required');
        return await commit(200, async () => {
          db.run('UPDATE admin_profiles SET recovery_confirmed = 1, updated_at = ? WHERE id = ?', [now(), profile.id]);
          const consumed = db.run('UPDATE local_auth_sessions SET revoked = 1, use_count = use_count + 1 WHERE id = ? AND revoked = 0 AND use_count = 0', [session.id]);
          if (consumed.changes !== 1) throw new HttpError(401, 'unauthorized');
          revokeProfileSessions(db, profile.id);
          const token = await issueSession(db, {
            actorType: 'admin', subject: session.subject, profileId: profile.id, role: session.role,
            assurance: 'aal2_totp', purpose: 'bootstrap_notice', authTime: now(), now: now()
          });
          await audit(session, 'recovery_confirm', 'admin_profile', profile.id, 'ok', 'provider_confirmed', correlation);
          return {recovery: true, codesStoredLocally: false, session: token};
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/admin/bootstrap/acknowledge') {
        assertBootstrapOpen(session, profile, 'bootstrap_notice');
        if (profile.recovery_confirmed !== 1 || profile.security_notice_ack !== 0) throw new HttpError(409, 'bootstrap_step');
        return await commit(200, async () => {
          db.run('UPDATE admin_profiles SET security_notice_ack = 1, bootstrap_closed = 1, updated_at = ? WHERE id = ?', [now(), profile.id]);
          const consumed = db.run('UPDATE local_auth_sessions SET revoked = 1, use_count = use_count + 1 WHERE id = ? AND revoked = 0 AND use_count = 0', [session.id]);
          if (consumed.changes !== 1) throw new HttpError(401, 'unauthorized');
          revokeProfileSessions(db, profile.id);
          const token = await issueSession(db, {
            actorType: 'admin', subject: session.subject, profileId: profile.id, role: session.role,
            assurance: 'aal2_totp', purpose: 'admin_access', authTime: now(), now: now()
          });
          await audit(session, 'notice_ack', 'admin_profile', profile.id, 'ok', 'acknowledged', correlation);
          return {notice: true, closed: true, session: token, privileged: true};
        });
      }

      if (request.method === 'POST' && url.pathname === '/api/applications') {
        if (session.role !== 'applicant') throw new HttpError(403, 'forbidden');
        return await commit(201, async () => {
          const application = await createDraft(db, env, {applicantId: session.applicant_id, now: now(), reapply: true});
          await audit(session, 'create_application', 'application', application.id, 'ok', 'draft', correlation);
          return projectApplication(application, 'applicant');
        });
      }
      if (request.method === 'GET' && url.pathname === '/api/applicant/application') {
        const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
        if (!application) throw new HttpError(404, 'not_found');
        return json(projectApplication(application, 'applicant'), 200, correlation);
      }
      if (request.method === 'PATCH' && url.pathname === '/api/applicant/application') {
        const body = await readJson(request);
        return await commit(200, async () => {
          const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          const updated = await patchDraft(db, env, application, {...body, now: now()});
          return projectApplication(updated, 'applicant');
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/consents') {
        const body = await readJson(request);
        return await commit(200, async () => {
          const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          recordConsents(db, application, body.consents, now());
          if (application.state === 'notices_presented') {
            await transition(db, {applicationId: application.id, to: 'consents_recorded', expectedVersion: application.version, actorRole: 'applicant', actorId: session.subject, reasonCode: 'consents_recorded', now: now(), correlationId: correlation, idempotencyKey: idem});
          }
          return {recorded: true};
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/identity/sessions') {
        const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
        if (!application || !['consents_recorded', 'identity_pending', 'identity_manual_review'].includes(application.state)) throw new HttpError(409, 'invalid_state');
        return await commit(201, async () => {
          const created = createIdentitySession(db, application, now);
          if (application.state === 'consents_recorded') {
            await transition(db, {applicationId: application.id, to: 'identity_pending', expectedVersion: application.version, actorRole: 'applicant', actorId: session.subject, reasonCode: 'manual_alternative', now: now(), correlationId: correlation, idempotencyKey: `${idem}-pending`});
          }
          return created;
        });
      }
      if (request.method === 'GET' && url.pathname === '/api/applicant/identity/status') {
        const application = db.get('SELECT id FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
        const row = db.get('SELECT state, assurance_label FROM identity_verifications WHERE application_id = ? ORDER BY created_at DESC LIMIT 1', [application.id]);
        return json({state: row?.state || 'not_started', label: SYNTHETIC_LABEL, realVerification: false}, 200, correlation);
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/uploads') {
        const body = await readJson(request);
        const bytes = Buffer.from(String(body.contentBase64 || ''), 'base64');
        if (bytes.byteLength > UPLOAD_LIMIT) throw new HttpError(413, 'too_large');
        return await commit(201, async () => {
          const application = db.get('SELECT id FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          const stored = await storeUpload(db, objectStore, {bytes, filename: body.filename, category: body.category, applicationId: application.id, now: now()});
          await audit(session, 'upload', 'document', stored.assetId, stored.status, 'scanned', correlation);
          return {id: stored.assetId, status: stored.status, storedInDatabase: false};
        });
      }
      const uploadPut = url.pathname.match(/^\/api\/applicant\/uploads\/([A-Za-z0-9_-]+)$/);
      if (request.method === 'PUT' && uploadPut) {
        const bytes = await readBodyLimited(request, UPLOAD_LIMIT);
        const filename = request.headers.get('x-filename') || 'file.pdf';
        const category = request.headers.get('x-category') || 'resume';
        return await commit(201, async () => {
          const application = db.get('SELECT id FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          const stored = await storeUpload(db, objectStore, {bytes, filename, category, applicationId: application.id, now: now()});
          return {id: stored.assetId, status: stored.status};
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/references') {
        const body = await readJson(request);
        if (body.kind === 'priest' || SWITCHES.ALLOW_REAL_PRIEST_CONTACT) throw new HttpError(409, 'priest_reference_disabled');
        return await commit(201, async () => {
          const application = db.get('SELECT id FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          const id = opaqueId('ref');
          db.run('INSERT INTO priest_references(id, application_id, kind, status, relationship_category, contact_envelope, official_source, created_at) VALUES (?, ?, ?, ?, ?, NULL, NULL, ?)', [
            id, application.id, body.kind === 'community' ? 'community' : 'professional', 'draft_unsent', 'claimed_relationship', now()
          ]);
          return {id, status: 'draft_unsent', contacted: false};
        });
      }
      const signRoute = url.pathname.match(/^\/api\/applicant\/signature-packets\/([A-Za-z0-9_-]+)\/sign$/);
      if (request.method === 'POST' && signRoute) {
        const body = await readJson(request);
        const version = db.get('SELECT * FROM agreement_template_versions WHERE id = ?', [signRoute[1]]);
        const evaluation = evaluateSignature({
          status: version?.status, counselApproved: false, category: 'contributor_acknowledgment',
          jurisdiction: version?.jurisdiction, classification: version?.classification, contentHash: version?.content_hash
        }, body);
        assertNeverPersisted(evaluation);
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/submit') {
        return await commit(200, async () => {
          const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          const updated = await transition(db, {applicationId: application.id, to: 'submitted', expectedVersion: application.version, actorRole: 'applicant', actorId: session.subject, reasonCode: 'applicant_submit', now: now(), correlationId: correlation, idempotencyKey: idem});
          return projectApplication(updated, 'applicant');
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/withdraw') {
        return await commit(200, async () => {
          const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          const updated = await transition(db, {applicationId: application.id, to: 'withdrawn', expectedVersion: application.version, actorRole: 'applicant', actorId: session.subject, reasonCode: 'applicant_withdrawal', now: now(), correlationId: correlation, idempotencyKey: idem});
          db.run("UPDATE identity_verifications SET state = 'session_expired' WHERE application_id = ?", [application.id]);
          return projectApplication(updated, 'applicant');
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/background/authorize') {
        throw new HttpError(409, 'background_policy_not_approved');
      }
      if (request.method === 'GET' && (url.pathname === '/api/applicant/background/status' || url.pathname === '/api/applicant/background/report')) {
        return json({status: 'not_requested', reportStored: false}, 200, correlation);
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/background/disputes') {
        throw new HttpError(409, 'background_policy_not_approved');
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/privacy/export') {
        const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
        const contact = db.get('SELECT * FROM applicant_contacts WHERE applicant_id = ?', [session.applicant_id]);
        const email = await unseal(env, 'applicant_contacts', contact.id, 'email', JSON.parse(contact.email_envelope));
        return await commit(200, async () => {
          await audit(session, 'export', 'application', application.id, 'ok', 'self_export', correlation);
          return {watermark: SYNTHETIC_LABEL, application: projectApplication(application, 'applicant'), email, bulk: false};
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/applicant/privacy/delete') {
        return await commit(202, async () => {
          const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
          const hold = db.get("SELECT id FROM legal_holds WHERE application_id = ? AND status = 'active'", [application.id]);
          db.run('INSERT INTO privacy_requests(id, application_id, kind, status, created_at) VALUES (?, ?, ?, ?, ?)', [
            opaqueId('prv'), application.id, 'deletion', hold ? 'blocked_by_hold' : 'open', now()
          ]);
          return {status: hold ? 'blocked_by_hold' : 'open'};
        });
      }
      if (request.method === 'GET' && url.pathname === '/api/applicant/status') {
        const application = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [session.applicant_id]);
        return json({...projectApplication(application, 'applicant'), label: SYNTHETIC_LABEL}, 200, correlation);
      }

      if (session.actor_type !== 'admin' && session.actor_type !== 'team') throw new HttpError(403, 'forbidden');
      if (session.actor_type === 'admin' && !roleHas(session.role, 'admin.audit.read') && url.pathname === '/api/admin/audit') {
        throw new HttpError(403, 'forbidden');
      }
      if (request.method === 'GET' && url.pathname === '/api/admin/applications') {
        if (session.role === 'legacy_catalog_administrator') throw new HttpError(403, 'forbidden');
        if (session.role === 'project_manager' || session.role === 'team_lead') return json({applications: []}, 200, correlation);
        if (!roleHas(session.role, 'admin.applications.read') && !roleHas(session.role, 'admin.applications.skills_read')) throw new HttpError(403, 'forbidden');
        const rows = db.all('SELECT * FROM applications ORDER BY created_at');
        return json({applications: rows.map((row) => projectApplication(row, session.role))}, 200, correlation);
      }
      const adminApp = url.pathname.match(/^\/api\/admin\/applications\/([A-Za-z0-9_-]+)(?:\/([a-z-]+))?$/);
      if (adminApp && request.method === 'GET') {
        if (!roleHas(session.role, 'admin.applications.read') && !roleHas(session.role, 'admin.applications.skills_read')) throw new HttpError(404, 'not_found');
        const application = db.get('SELECT * FROM applications WHERE id = ?', [adminApp[1]]);
        if (!application) throw new HttpError(404, 'not_found');
        return json(projectApplication(application, session.role), 200, correlation);
      }
      if (adminApp && request.method === 'POST') {
        const action = adminApp[2];
        const body = await readJson(request);
        if (body.role) throw new HttpError(403, 'forbidden');
        if ((action === 'decision' || action === 'request-information') && !roleHas(session.role, 'admin.decision')) throw new HttpError(403, 'forbidden');
        if (action === 'identity-review' && !roleHas(session.role, 'admin.identity.review')) throw new HttpError(403, 'forbidden');
        const application = db.get('SELECT * FROM applications WHERE id = ?', [adminApp[1]]);
        if (!application) throw new HttpError(404, 'not_found');
        if (action === 'decision' || action === 'identity-review') {
          return await commit(200, async () => {
            const updated = await transition(db, {applicationId: application.id, to: body.to, expectedVersion: body.expectedVersion, actorRole: session.role, actorId: session.subject, reasonCode: body.reasonCode, now: now(), correlationId: correlation, idempotencyKey: idem});
            await audit(session, action, 'application', application.id, 'ok', body.reasonCode, correlation);
            return projectApplication(updated, session.role);
          });
        }
        if (['background-review', 'pre-adverse-action', 'final-adverse-action'].includes(action)) {
          const evaluation = evaluateAdverseAction({policyStatus: 'not_approved', autoReject: body.autoReject === true});
          return json({error: 'Request could not be completed', code: 'background_policy_not_approved', failures: evaluation.failures, legalEffect: false}, 409, correlation);
        }
        if (action === 'request-information') {
          return await commit(200, async () => {
            db.run('INSERT INTO information_requests(id, application_id, status, prompt_code, created_at) VALUES (?, ?, ?, ?, ?)', [opaqueId('inf'), application.id, 'open', 'additional_document', now()]);
            const updated = await transition(db, {applicationId: application.id, to: 'information_requested', expectedVersion: application.version, actorRole: session.role, actorId: session.subject, reasonCode: 'information_requested', now: now(), correlationId: correlation, idempotencyKey: idem});
            return projectApplication(updated, session.role);
          });
        }
        if (action === 'reference-review' || action === 'credential-review' || action === 'skill-assessments' || action === 'retention') {
          return json({recorded: false, code: 'pending_human', legalEffect: false}, 202, correlation);
        }
        throw new HttpError(404, 'not_found');
      }
      if (request.method === 'GET' && url.pathname === '/api/admin/audit') {
        if (!roleHas(session.role, 'admin.audit.read')) throw new HttpError(403, 'forbidden');
        const rows = db.all('SELECT seq, action, outcome, reason_code, resource_type FROM audit_events ORDER BY seq');
        return json({events: rows}, 200, correlation);
      }
      if (request.method === 'POST' && url.pathname === '/api/admin/assignments') {
        if (session.actor_type !== 'admin' || isReadOnly(session.role) || !roleHas(session.role, 'admin.assignments.write')) {
          throw new HttpError(403, 'forbidden');
        }
        const body = await readJson(request);
        return await commit(409, async () => {
          const placed = placeBlockedAssignment(db, {taskId: body.taskId || 'task_pending', teamId: body.teamId, applicantId: body.applicantId || null, now: now()});
          return {...placed, code: 'productive_work_gate'};
        });
      }
      if (request.method === 'GET' && url.pathname === '/api/work/me') {
        const teams = db.all('SELECT team_id, role, status FROM team_memberships WHERE provider_subject = ?', [session.subject]);
        return json({teams, vettingVisible: false}, 200, correlation);
      }
      const packageRoute = url.pathname.match(/^\/api\/work\/packages\/([A-Za-z0-9_-]+)$/);
      if (request.method === 'GET' && packageRoute) {
        const member = db.get("SELECT team_id FROM team_memberships WHERE provider_subject = ? AND status = 'sandbox_nonproductive'", [session.subject]);
        if (!member) throw new HttpError(404, 'not_found');
        const deliverables = db.all('SELECT id, title, status, impact FROM deliverables WHERE team_id = ?', [member.team_id]);
        return json({id: packageRoute[1], deliverables, vettingVisible: false}, 200, correlation);
      }
      if (request.method === 'POST' && url.pathname === '/api/work/publish') throw new HttpError(403, 'publish_not_permitted');
      return json({error: 'Request could not be completed', code: 'not_found'}, 404, correlation);
    } catch (error) {
      const mapped = mapError(error);
      return json(mapped.body, mapped.status, correlation);
    }
  }

  return {fetch, db, objectStore, outbox, now, ports: {password: passwordPort, mfa: mfaPort, recovery: recoveryPort}};
}

function assertNeverPersisted(evaluation) {
  if (evaluation.ok) throw new HttpError(409, 'signature_gate_closed');
  throw new HttpError(409, evaluation.failures[0] || 'template_not_approved');
}

export async function openDatabase(sqlite, migrationSql) {
  const {wrapDatabase} = await import('./db.js');
  const db = wrapDatabase(sqlite);
  db.exec(migrationSql);
  return db;
}

export default {
  async fetch() {
    return new Response(JSON.stringify({error: 'Request could not be completed', code: 'local_binding_required'}), {
      status: 503,
      headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}
    });
  }
};
