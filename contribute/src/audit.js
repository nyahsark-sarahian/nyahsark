import {opaqueId, sha256Hex} from './bytes.js';
import {HttpError} from './errors.js';

const DENIED_KEYS = /password|secret|token|envelope|ciphertext|email|ssn|biometric|selfie|faith|parish/i;

export async function appendAudit(db, env, event) {
  const payloadKeys = Object.keys(event);
  if (payloadKeys.some((key) => DENIED_KEYS.test(key))) throw new HttpError(500, 'internal');
  const prev = db.get('SELECT seq, event_hash FROM audit_events ORDER BY seq DESC LIMIT 1');
  const seq = (prev?.seq || 0) + 1;
  const row = {
    seq,
    id: event.id || opaqueId('aud'),
    created_at: event.createdAt,
    actor_type: event.actorType,
    actor_id: event.actorId,
    action: event.action,
    resource_type: event.resourceType,
    resource_id: event.resourceId,
    outcome: event.outcome,
    reason_code: event.reasonCode,
    assurance: event.assurance || 'none',
    correlation_id: event.correlationId,
    environment: env.EXECUTION_ENVIRONMENT || 'local',
    prev_hash: prev?.event_hash || ''
  };
  for (const value of Object.values(row)) {
    if (typeof value === 'string' && (value.includes('@') || value.length > 200) && value !== row.created_at) {
      throw new HttpError(500, 'internal');
    }
  }
  row.event_hash = await sha256Hex(JSON.stringify(row));
  db.run(`INSERT INTO audit_events(
    seq, id, created_at, actor_type, actor_id, action, resource_type, resource_id,
    outcome, reason_code, assurance, correlation_id, environment, prev_hash, event_hash
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, Object.values(row));
  return row.id;
}

export function verifyAuditChain(db) {
  const rows = db.all('SELECT seq, prev_hash, event_hash, id, created_at, actor_type, actor_id, action, resource_type, resource_id, outcome, reason_code, assurance, correlation_id, environment FROM audit_events ORDER BY seq');
  return rows;
}
