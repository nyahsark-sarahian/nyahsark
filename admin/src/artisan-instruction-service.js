import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const FORMATS = new Set(['PAINT_BY_NUMBER', 'SIMPLIFIED_VISUAL', 'STEPPED']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function normalizeSteps(steps) {
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 50) invalid('Instruction steps are invalid');
  return steps.map((step, index) => {
    if (!step || typeof step !== 'object' || Array.isArray(step)) invalid('Instruction steps are invalid');
    const body = textField(step.body, `Step ${index + 1}`, {min: 1, max: 2000});
    const visualHint = step.visualHint == null || step.visualHint === ''
      ? ''
      : textField(step.visualHint, `Step ${index + 1} visual hint`, {min: 1, max: 400});
    return {step_number: index + 1, body, visual_hint: visualHint};
  });
}

export async function createArtisanInstructionPack(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan instructions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  if (!FORMATS.has(input.format)) invalid('Instruction format is invalid');
  const title = textField(input.title, 'Instruction title', {min: 1, max: 160});
  const steps = normalizeSteps(input.steps);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-instruction-pack.v1',
    assignment_id: input.assignmentId,
    pack_format: input.format,
    title,
    status: 'DRAFT',
    steps
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-instruction-pack-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_assignment_instruction_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Instruction pack retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const assignment = await database.prepare('SELECT id FROM artisan_assignments WHERE id=?').bind(input.assignmentId).first();
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  const id = `artisan-ipack-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-icmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    pack_id: id,
    assignment_id: input.assignmentId,
    format: input.format,
    title,
    status: 'DRAFT',
    step_count: steps.length,
    steps,
    content_version: 1,
    content_hash: contentHash
  };
  const statements = [
    database.prepare(
      `INSERT INTO artisan_assignment_instruction_packs(
        id,assignment_id,format,title,status,content_version,content_hash
      ) VALUES(?,?,?,?,'DRAFT',1,?)`
    ).bind(id, input.assignmentId, input.format, title, contentHash)
  ];
  for (const step of steps) {
    const stepId = `artisan-istep-${(await sha256Hex(`${input.requestId}\n${step.step_number}`)).slice(0, 32)}`;
    statements.push(database.prepare(
      `INSERT INTO artisan_assignment_instruction_steps(id,pack_id,step_number,body,visual_hint)
       VALUES(?,?,?,?,?)`
    ).bind(stepId, id, step.step_number, step.body, step.visual_hint));
  }
  statements.push(database.prepare(
    `INSERT INTO artisan_assignment_instruction_commands(id,pack_id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,?, 'CREATE_PACK',?)`
  ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result)));
  try {
    await database.batch(statements);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Instruction pack already exists for this assignment');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function publishArtisanInstructionPack(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan instructions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.packId !== 'string' || !ID_PATTERN.test(input.packId)) invalid('Instruction pack is invalid');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-instruction-pack-publish.v1',
    request_id: input.requestId,
    pack_id: input.packId,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_assignment_instruction_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Instruction publish retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const pack = await database.prepare(
    'SELECT id,assignment_id,format,title,status,content_version,content_hash FROM artisan_assignment_instruction_packs WHERE id=?'
  ).bind(input.packId).first();
  if (!pack) throw new HttpError(404, 'Instruction pack not found');
  if (pack.status !== 'DRAFT') throw new HttpError(409, 'Only draft instruction packs can be published');
  const stepCount = await database.prepare(
    'SELECT count(*) AS n FROM artisan_assignment_instruction_steps WHERE pack_id=?'
  ).bind(input.packId).first();
  if (!stepCount || Number(stepCount.n) < 1) throw new HttpError(409, 'Instruction pack has no steps');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-instruction-pack-publish.v1',
    pack_id: input.packId,
    prior_content_hash: pack.content_hash,
    status: 'PUBLISHED'
  }));
  const commandId = `artisan-icmd-${(await sha256Hex(`${input.requestId}\npublish`)).slice(0, 32)}`;
  const result = {
    pack_id: input.packId,
    assignment_id: pack.assignment_id,
    format: pack.format,
    title: pack.title,
    status: 'PUBLISHED',
    step_count: Number(stepCount.n),
    content_version: Number(pack.content_version) + 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_assignment_instruction_packs
       SET status='PUBLISHED',content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='DRAFT'`
    ).bind(contentHash, input.packId),
    database.prepare(
      `INSERT INTO artisan_assignment_instruction_commands(id,pack_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'PUBLISH_PACK',?)`
    ).bind(commandId, input.packId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerArtisanInstructionSteps(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan instruction steps are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT s.id,s.body,s.visual_hint,p.status
     FROM artisan_assignment_instruction_steps s
     JOIN artisan_assignment_instruction_packs p ON p.id=s.pack_id
     JOIN artisan_assignments a ON a.id=p.assignment_id
     JOIN artisan_participants n ON n.id=a.participant_id
     WHERE n.account_subject=?
     ORDER BY p.created_at DESC,s.step_number ASC,s.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      step_id: row.id,
      body: row.body,
      visual_hint: row.visual_hint,
      status: row.status
    }))
  };
}

export async function listOwnerArtisanInstructionPacks(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan instructions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,assignment_id,title,status
     FROM artisan_assignment_instruction_packs
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      pack_id: row.id,
      assignment_id: row.assignment_id,
      title: row.title,
      status: row.status
    }))
  };
}

export async function getArtisanInstructionPack(database, assignmentId) {
  if (typeof assignmentId !== 'string' || !ID_PATTERN.test(assignmentId)) invalid('Assignment is invalid');
  const pack = await database.prepare(
    `SELECT id,assignment_id,format,title,status,content_version,created_at,updated_at
     FROM artisan_assignment_instruction_packs WHERE assignment_id=?`
  ).bind(assignmentId).first();
  if (!pack) throw new HttpError(404, 'Instruction pack not found');
  const steps = await database.prepare(
    `SELECT step_number,body,visual_hint FROM artisan_assignment_instruction_steps
     WHERE pack_id=? ORDER BY step_number ASC`
  ).bind(pack.id).all();
  return {
    pack_id: pack.id,
    assignment_id: pack.assignment_id,
    format: pack.format,
    title: pack.title,
    status: pack.status,
    content_version: Number(pack.content_version),
    steps: (steps?.results ?? steps ?? []).map((row) => ({
      step_number: Number(row.step_number),
      body: row.body,
      visual_hint: row.visual_hint
    })),
    created_at: Number(pack.created_at),
    updated_at: Number(pack.updated_at)
  };
}
