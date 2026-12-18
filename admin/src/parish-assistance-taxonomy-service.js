import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

const SYNTHETIC_TEN = [
  ['SACRAMENTAL_CARE', 'Sacramental care'],
  ['HOMEBOUND_VISIT', 'Homebound visit'],
  ['FUNERAL_SUPPORT', 'Funeral support'],
  ['COUNSELING_REFERRAL', 'Counseling referral'],
  ['MATERIAL_ASSISTANCE', 'Material assistance'],
  ['TRANSPORT_HELP', 'Transport help'],
  ['VOLUNTEER_COORDINATION', 'Volunteer coordination'],
  ['SAFEGUARDING_CONCERN', 'Safeguarding concern'],
  ['APPOINTMENT_REQUEST', 'Appointment request'],
  ['GENERAL_PASTORAL', 'General pastoral']
];

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_taxonomy_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish taxonomy retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishParishAssistanceTaxonomy(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance taxonomy is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const versionLabel = typeof input?.versionLabel === 'string' && input.versionLabel.trim()
    ? input.versionLabel.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 80)
    : 'synthetic-ten-v1';
  if (!versionLabel) invalid('Version label is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-taxonomy.v1',
    version_label: versionLabel,
    categories: SYNTHETIC_TEN.map(([code]) => code),
    live_routing_enabled: false,
    synthetic_fixture: true
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-taxonomy-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const existing = await database.prepare(
    'SELECT id FROM parish_service_taxonomy_versions WHERE version_label=?'
  ).bind(versionLabel).first();
  if (existing) throw new HttpError(409, 'Taxonomy version already exists');
  const versionId = `paxtax-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxtaxcmd-${(await sha256Hex(`${input.requestId}\npublish`)).slice(0, 32)}`;
  const categories = [];
  const statements = [
    database.prepare(
      `INSERT INTO parish_service_taxonomy_versions(
        id,version_label,status,live_routing_enabled,synthetic_fixture,content_hash
      ) VALUES(?,?,'PUBLISHED',0,1,?)`
    ).bind(versionId, versionLabel, contentHash)
  ];
  for (const [index, [stableCode, displayName]] of SYNTHETIC_TEN.entries()) {
    const categoryId = `paxcat-${(await sha256Hex(`${input.requestId}\n${stableCode}`)).slice(0, 32)}`;
    const intake = JSON.stringify({
      required_fields: ['summary'],
      optional_fields: ['preferred_contact_window'],
      minimization: true,
      client_eligibility_authority: false
    });
    const categoryHash = await sha256Hex(`${contentHash}\n${stableCode}`);
    categories.push({
      category_id: categoryId,
      stable_code: stableCode,
      display_name: displayName,
      sort_order: index + 1
    });
    statements.push(database.prepare(
      `INSERT INTO parish_service_taxonomy_categories(
        id,taxonomy_version_id,stable_code,display_name,sort_order,intake_schema_json,content_hash
      ) VALUES(?,?,?,?,?,?,?)`
    ).bind(categoryId, versionId, stableCode, displayName, index + 1, intake, categoryHash));
  }
  const result = {
    taxonomy_version_id: versionId,
    version_label: versionLabel,
    status: 'PUBLISHED',
    category_count: 10,
    categories,
    live_routing_enabled: false,
    synthetic_fixture: true,
    notice: 'Synthetic ten-category fixture published. Live routing activation stays off until authorized Church rules are verified.',
    content_hash: contentHash
  };
  statements.push(database.prepare(
    `INSERT INTO parish_taxonomy_commands(id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,'PUBLISH_TAXONOMY',?)`
  ).bind(commandId, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function listOwnerParishTaxonomyVersions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance taxonomy is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,version_label,status,live_routing_enabled
     FROM parish_service_taxonomy_versions
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      taxonomy_version_id: row.id,
      version_label: row.version_label,
      status: row.status,
      live_routing_enabled: Number(row.live_routing_enabled) === 1
    }))
  };
}

export async function listOwnerParishTaxonomyCategories(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance taxonomy is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT c.id,c.stable_code,c.display_name,v.status
     FROM parish_service_taxonomy_categories c
     JOIN parish_service_taxonomy_versions v ON v.id=c.taxonomy_version_id
     ORDER BY v.created_at DESC,c.sort_order ASC,c.id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      category_id: row.id,
      stable_code: row.stable_code,
      display_name: row.display_name,
      status: row.status
    }))
  };
}

export async function getPublishedParishAssistanceTaxonomy(database) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance taxonomy is temporarily unavailable');
  const version = await database.prepare(
    `SELECT id,version_label,status,live_routing_enabled,synthetic_fixture
     FROM parish_service_taxonomy_versions
     WHERE status='PUBLISHED'
     ORDER BY created_at DESC LIMIT 1`
  ).first();
  if (!version) {
    return {
      status: 'EMPTY',
      category_count: 0,
      categories: [],
      live_routing_enabled: false,
      synthetic_fixture: true,
      notice: 'No published taxonomy yet. Owner must publish the synthetic ten-category fixture.'
    };
  }
  const rows = await database.prepare(
    `SELECT id,stable_code,display_name,sort_order,intake_schema_json
     FROM parish_service_taxonomy_categories
     WHERE taxonomy_version_id=?
     ORDER BY sort_order`
  ).bind(version.id).all();
  const categories = (rows?.results ?? rows ?? []).map((row) => ({
    category_id: row.id,
    stable_code: row.stable_code,
    display_name: row.display_name,
    sort_order: Number(row.sort_order),
    intake_schema: JSON.parse(row.intake_schema_json)
  }));
  return {
    taxonomy_version_id: version.id,
    version_label: version.version_label,
    status: version.status,
    category_count: categories.length,
    categories,
    live_routing_enabled: false,
    synthetic_fixture: Number(version.synthetic_fixture) === 1
  };
}
