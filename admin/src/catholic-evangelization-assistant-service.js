import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Evangelization curation requires owner authorization');
  }
  return subject(actor.subject);
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM evangel_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Evangelization retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishEvangelFormationResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Evangelization resources are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input?.rankingInferred === true) invalid('Inferred ranking is forbidden');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const audienceLabel = textField(input.audienceLabel, 'Audience label', {min: 1, max: 120});
  const languageLabel = textField(input.languageLabel, 'Language label', {min: 1, max: 80});
  const accessibilityLabel = textField(input.accessibilityLabel, 'Accessibility label', {min: 1, max: 160});
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  const datedLabel = textField(input.datedLabel, 'Dated label', {min: 1, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-formation-resource.v1',
    public_slug: input.publicSlug,
    title,
    audience_label: audienceLabel,
    language_label: languageLabel,
    accessibility_label: accessibilityLabel,
    source_label: sourceLabel,
    dated_label: datedLabel,
    ranking_inferred: 0,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-formation-resource-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `eva-res-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eva-cmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId,
    public_slug: input.publicSlug,
    title,
    audience_label: audienceLabel,
    language_label: languageLabel,
    accessibility_label: accessibilityLabel,
    source_label: sourceLabel,
    dated_label: datedLabel,
    ranking_inferred: false,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO evangel_formation_resources(
        id,public_slug,title,audience_label,language_label,accessibility_label,source_label,dated_label,ranking_inferred,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,0,'APPROVED','CATHOLIC',?)`
    ).bind(resourceId, input.publicSlug, title, audienceLabel, languageLabel, accessibilityLabel, sourceLabel, datedLabel, contentHash),
    database.prepare(
      `INSERT INTO evangel_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openEvangelResearchQuestion(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Evangelization research questions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const questionText = textField(input.questionText, 'Question text', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-research-question.v1',
    public_slug: input.publicSlug,
    question_text: questionText,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-research-question-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const questionId = `eva-qst-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eva-cmd-${(await sha256Hex(`${input.requestId}\nquestion`)).slice(0, 32)}`;
  const result = {
    question_id: questionId,
    public_slug: input.publicSlug,
    question_text: questionText,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO evangel_research_questions(
        id,public_slug,question_text,status,faith_scope,content_hash
      ) VALUES(?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(questionId, input.publicSlug, questionText, contentHash),
    database.prepare(
      `INSERT INTO evangel_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_RESEARCH_QUESTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createEvangelResearchPacket(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Evangelization research packets are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.questionId !== 'string' || !ID_PATTERN.test(input.questionId)) invalid('Question is invalid');
  if (input?.fabricatedAnswer === true) invalid('Fabricated answers are forbidden');
  const question = await database.prepare(
    `SELECT id,status FROM evangel_research_questions WHERE id=?`
  ).bind(input.questionId).first();
  if (!question || !['OPEN', 'PACKED', 'REVIEWING'].includes(question.status)) {
    throw new HttpError(404, 'Open research question not found');
  }
  const citedSourceLabel = textField(input.citedSourceLabel, 'Cited source label', {min: 1, max: 200});
  const competingQualification = textField(input.competingQualification, 'Competing qualification', {min: 1, max: 800});
  const contextualQualification = textField(input.contextualQualification, 'Contextual qualification', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-research-packet.v1',
    question_id: question.id,
    cited_source_label: citedSourceLabel,
    competing_qualification: competingQualification,
    contextual_qualification: contextualQualification,
    fabricated_answer: 0,
    human_reviewed: 0,
    status: 'READY_FOR_REVIEW',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-research-packet-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const packetId = `eva-pkt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eva-cmd-${(await sha256Hex(`${input.requestId}\npacket`)).slice(0, 32)}`;
  const result = {
    packet_id: packetId,
    question_id: question.id,
    cited_source_label: citedSourceLabel,
    competing_qualification: competingQualification,
    contextual_qualification: contextualQualification,
    fabricated_answer: false,
    human_reviewed: false,
    status: 'READY_FOR_REVIEW',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO evangel_research_packets(
        id,question_id,cited_source_label,competing_qualification,contextual_qualification,fabricated_answer,human_reviewed,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,0,'READY_FOR_REVIEW','CATHOLIC',?)`
    ).bind(packetId, question.id, citedSourceLabel, competingQualification, contextualQualification, contentHash),
    database.prepare(
      `UPDATE evangel_research_questions SET status='PACKED' WHERE id=?`
    ).bind(question.id),
    database.prepare(
      `INSERT INTO evangel_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_RESEARCH_PACKET',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishEvangelResearchPacket(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Evangelization research publication is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.packetId !== 'string' || !ID_PATTERN.test(input.packetId)) invalid('Packet is invalid');
  if (input?.humanReviewed !== true) invalid('Research packets require human review before publication');
  const packet = await database.prepare(
    `SELECT id,question_id,status,content_hash FROM evangel_research_packets WHERE id=?`
  ).bind(input.packetId).first();
  if (!packet || packet.status !== 'READY_FOR_REVIEW') {
    throw new HttpError(404, 'Research packet ready for review not found');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-research-packet-publish.v1',
    packet_id: packet.id,
    question_id: packet.question_id,
    human_reviewed: 1,
    status: 'PUBLISHED',
    prior_content_hash: packet.content_hash,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-research-packet-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `eva-cmd-${(await sha256Hex(`${input.requestId}\npublish-packet`)).slice(0, 32)}`;
  const result = {
    packet_id: packet.id,
    question_id: packet.question_id,
    human_reviewed: true,
    fabricated_answer: false,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE evangel_research_packets SET human_reviewed=1, status='PUBLISHED', content_hash=? WHERE id=?`
    ).bind(contentHash, packet.id),
    database.prepare(
      `UPDATE evangel_research_questions SET status='PUBLISHED' WHERE id=?`
    ).bind(packet.question_id),
    database.prepare(
      `INSERT INTO evangel_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_RESEARCH_PACKET',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function registerEvangelPastoralContact(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Pastoral contacts are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input?.verified !== true) invalid('Pastoral contacts must be verified before listing');
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 160});
  const contactChannel = textField(input.contactChannel, 'Contact channel', {min: 1, max: 160});
  const nonemergencyWarning = textField(input.nonemergencyWarning, 'Nonemergency warning', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-pastoral-contact.v1',
    public_slug: input.publicSlug,
    display_name: displayName,
    contact_channel: contactChannel,
    verified: 1,
    nonemergency_warning: nonemergencyWarning,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-pastoral-contact-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const contactId = `eva-ctc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eva-cmd-${(await sha256Hex(`${input.requestId}\ncontact`)).slice(0, 32)}`;
  const result = {
    contact_id: contactId,
    public_slug: input.publicSlug,
    display_name: displayName,
    contact_channel: contactChannel,
    verified: true,
    nonemergency_warning: nonemergencyWarning,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO evangel_pastoral_contacts(
        id,public_slug,display_name,contact_channel,verified,nonemergency_warning,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,1,?,'ACTIVE','CATHOLIC',?)`
    ).bind(contactId, input.publicSlug, displayName, contactChannel, nonemergencyWarning, contentHash),
    database.prepare(
      `INSERT INTO evangel_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_PASTORAL_CONTACT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitEvangelAssistanceReferral(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Pastoral assistance referrals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.contactId !== 'string' || !ID_PATTERN.test(input.contactId)) invalid('Contact is invalid');
  if (input?.consentGiven !== true) invalid('Assistance referrals require explicit consent');
  if (input?.givingOrPurchaseInvolved === true) invalid('Giving and purchases are irrelevant to pastoral assistance referrals');
  const contact = await database.prepare(
    `SELECT id,verified,status FROM evangel_pastoral_contacts WHERE id=?`
  ).bind(input.contactId).first();
  if (!contact || contact.status !== 'ACTIVE' || contact.verified !== 1) {
    throw new HttpError(404, 'Verified pastoral contact not found');
  }
  const consentedSummary = textField(input.consentedSummary, 'Consented summary', {min: 1, max: 400});
  const requesterSubject = subject(actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-assistance-referral.v1',
    contact_id: contact.id,
    requester_subject: requesterSubject,
    consented_summary: consentedSummary,
    consent_given: 1,
    giving_or_purchase_involved: 0,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.evangel-assistance-referral-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: requesterSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const referralId = `eva-ref-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eva-cmd-${(await sha256Hex(`${input.requestId}\nreferral`)).slice(0, 32)}`;
  const result = {
    referral_id: referralId,
    contact_id: contact.id,
    requester_subject: requesterSubject,
    consent_given: true,
    giving_or_purchase_involved: false,
    status: 'QUEUED',
    nonemergency: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO evangel_assistance_referrals(
        id,contact_id,requester_subject,consented_summary,consent_given,giving_or_purchase_involved,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,1,0,'QUEUED','CATHOLIC',?)`
    ).bind(referralId, contact.id, requesterSubject, consentedSummary, contentHash),
    database.prepare(
      `INSERT INTO evangel_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_ASSISTANCE_REFERRAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listEvangelResearchPackets(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Evangelization research packets are temporarily unavailable');
  requireOwner(actor);
  const rows = await database.prepare(
    `SELECT id,question_id,cited_source_label,competing_qualification,contextual_qualification,status
     FROM evangel_research_packets
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      packet_id: row.id,
      question_id: row.question_id,
      cited_source_label: row.cited_source_label,
      competing_qualification: row.competing_qualification,
      contextual_qualification: row.contextual_qualification,
      status: row.status
    }))
  };
}
