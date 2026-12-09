import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM homily_research_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Homily research retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishHomilyScriptureEdition(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Homily scripture editions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Scripture edition publishing requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const languageTag = textField(input.languageTag || 'en', 'Language tag', {min: 2, max: 16});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-scripture-edition.v1',
    public_slug: input.publicSlug,
    title,
    language_tag: languageTag,
    status: 'AUTHORIZED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-scripture-edition-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const editionId = `hom-edt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hom-cmd-${(await sha256Hex(`${input.requestId}\nedition`)).slice(0, 32)}`;
  const result = {
    edition_id: editionId,
    public_slug: input.publicSlug,
    title,
    language_tag: languageTag,
    status: 'AUTHORIZED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO homily_scripture_editions(
        id,public_slug,title,language_tag,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'AUTHORIZED','CATHOLIC',?)`
    ).bind(editionId, input.publicSlug, title, languageTag, contentHash),
    database.prepare(
      `INSERT INTO homily_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_EDITION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addHomilyScripturePassage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Homily scripture passages are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Scripture passage authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.editionId !== 'string' || !ID_PATTERN.test(input.editionId)) invalid('Edition is invalid');
  if (input.inventedOrConflated === true) invalid('Scripture passages may not invent or silently conflate text');
  const edition = await database.prepare(
    `SELECT id,status FROM homily_scripture_editions WHERE id=?`
  ).bind(input.editionId).first();
  if (!edition || edition.status !== 'AUTHORIZED') throw new HttpError(404, 'Authorized scripture edition not found');
  const citationLabel = textField(input.citationLabel, 'Citation label', {min: 1, max: 160});
  const lectionaryLabel = input.lectionaryLabel
    ? textField(input.lectionaryLabel, 'Lectionary label', {min: 1, max: 160})
    : null;
  const verseText = textField(input.verseText, 'Verse text', {min: 1, max: 2000});
  const sourceLink = textField(input.sourceLink, 'Source link', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-scripture-passage.v1',
    edition_id: edition.id,
    citation_label: citationLabel,
    lectionary_label: lectionaryLabel,
    verse_text: verseText,
    source_link: sourceLink,
    invented_or_conflated: 0,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-scripture-passage-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const passageId = `hom-scp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hom-cmd-${(await sha256Hex(`${input.requestId}\nscripture`)).slice(0, 32)}`;
  const result = {
    passage_id: passageId,
    edition_id: edition.id,
    citation_label: citationLabel,
    lectionary_label: lectionaryLabel,
    verse_text: verseText,
    source_link: sourceLink,
    invented_or_conflated: false,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO homily_scripture_passages(
        id,edition_id,citation_label,lectionary_label,verse_text,source_link,invented_or_conflated,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,0,'ACTIVE','CATHOLIC',?)`
    ).bind(passageId, edition.id, citationLabel, lectionaryLabel, verseText, sourceLink, contentHash),
    database.prepare(
      `INSERT INTO homily_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_SCRIPTURE_PASSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchHomilyScripture(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Homily scripture search is temporarily unavailable');
  const q = typeof input.q === 'string' && input.q.trim() ? textField(input.q, 'Query', {min: 1, max: 120}) : '';
  const rows = await database.prepare(
    `SELECT p.id,p.citation_label,p.lectionary_label,p.verse_text,p.source_link,e.title AS edition_title,e.language_tag
     FROM homily_scripture_passages p
     JOIN homily_scripture_editions e ON e.id=p.edition_id
     WHERE p.status='ACTIVE' AND e.status='AUTHORIZED' AND p.invented_or_conflated=0
       AND (?='' OR p.citation_label LIKE '%' || ? || '%' OR p.lectionary_label LIKE '%' || ? || '%' OR p.verse_text LIKE '%' || ? || '%')
     ORDER BY p.citation_label ASC
     LIMIT 50`
  ).bind(q, q, q, q).all();
  return {
    items: (rows.results || []).map((row) => ({
      passage_id: row.id,
      citation_label: row.citation_label,
      lectionary_label: row.lectionary_label,
      verse_text: row.verse_text,
      source_link: row.source_link,
      edition_title: row.edition_title,
      language_tag: row.language_tag,
      invented_or_conflated: false
    }))
  };
}

export async function publishHomilyPatristicWork(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Homily patristic works are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Patristic publishing requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['PUBLIC_DOMAIN', 'LICENSED'].includes(input.rightsClass)) invalid('Rights class is invalid');
  const authorLabel = textField(input.authorLabel, 'Author label', {min: 1, max: 160});
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const editionLabel = textField(input.editionLabel, 'Edition label', {min: 1, max: 160});
  const translatorLabel = input.translatorLabel
    ? textField(input.translatorLabel, 'Translator label', {min: 1, max: 160})
    : null;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-patristic-work.v1',
    public_slug: input.publicSlug,
    author_label: authorLabel,
    title,
    edition_label: editionLabel,
    translator_label: translatorLabel,
    rights_class: input.rightsClass,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-patristic-work-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const workId = `hom-pat-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hom-cmd-${(await sha256Hex(`${input.requestId}\npatristic`)).slice(0, 32)}`;
  const result = {
    work_id: workId,
    public_slug: input.publicSlug,
    author_label: authorLabel,
    title,
    edition_label: editionLabel,
    translator_label: translatorLabel,
    rights_class: input.rightsClass,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO homily_patristic_works(
        id,public_slug,author_label,title,edition_label,translator_label,rights_class,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(workId, input.publicSlug, authorLabel, title, editionLabel, translatorLabel, input.rightsClass, contentHash),
    database.prepare(
      `INSERT INTO homily_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_PATRISTIC_WORK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addHomilyPatristicPassage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Homily patristic passages are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Patristic passage authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.workId !== 'string' || !ID_PATTERN.test(input.workId)) invalid('Work is invalid');
  const work = await database.prepare(
    `SELECT id,status FROM homily_patristic_works WHERE id=?`
  ).bind(input.workId).first();
  if (!work || work.status !== 'PUBLISHED') throw new HttpError(404, 'Patristic work not found');
  const locatorLabel = textField(input.locatorLabel, 'Locator label', {min: 1, max: 160});
  const themeLabel = textField(input.themeLabel, 'Theme label', {min: 1, max: 160});
  const passageSummary = textField(input.passageSummary, 'Passage summary', {min: 1, max: 800});
  const qualificationNote = textField(input.qualificationNote, 'Qualification note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-patristic-passage.v1',
    work_id: work.id,
    locator_label: locatorLabel,
    theme_label: themeLabel,
    passage_summary: passageSummary,
    qualification_note: qualificationNote,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-patristic-passage-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const passageId = `hom-pps-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hom-cmd-${(await sha256Hex(`${input.requestId}\nppassage`)).slice(0, 32)}`;
  const result = {
    passage_id: passageId,
    work_id: work.id,
    locator_label: locatorLabel,
    theme_label: themeLabel,
    passage_summary: passageSummary,
    qualification_note: qualificationNote,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO homily_patristic_passages(
        id,work_id,locator_label,theme_label,passage_summary,qualification_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(passageId, work.id, locatorLabel, themeLabel, passageSummary, qualificationNote, contentHash),
    database.prepare(
      `INSERT INTO homily_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_PATRISTIC_PASSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchHomilyPatristics(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Homily patristic search is temporarily unavailable');
  const q = typeof input.q === 'string' && input.q.trim() ? textField(input.q, 'Query', {min: 1, max: 120}) : '';
  const rows = await database.prepare(
    `SELECT p.id,p.locator_label,p.theme_label,p.passage_summary,p.qualification_note,w.author_label,w.title,w.edition_label,w.translator_label,w.rights_class
     FROM homily_patristic_passages p
     JOIN homily_patristic_works w ON w.id=p.work_id
     WHERE p.status='ACTIVE' AND w.status='PUBLISHED'
       AND (?='' OR p.theme_label LIKE '%' || ? || '%' OR w.author_label LIKE '%' || ? || '%' OR w.title LIKE '%' || ? || '%')
     ORDER BY w.author_label ASC, p.locator_label ASC
     LIMIT 50`
  ).bind(q, q, q, q).all();
  return {
    items: (rows.results || []).map((row) => ({
      passage_id: row.id,
      locator_label: row.locator_label,
      theme_label: row.theme_label,
      passage_summary: row.passage_summary,
      qualification_note: row.qualification_note,
      author_label: row.author_label,
      title: row.title,
      edition_label: row.edition_label,
      translator_label: row.translator_label,
      rights_class: row.rights_class
    }))
  };
}

export async function reviewHomilyContextEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Homily context entries are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Context review requires human reviewer authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.presentedAsDoctrine === true) invalid('Context assistance may not be presented as doctrine');
  if (input.humanReviewed !== true) invalid('Context entries require explicit human review');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contextSummary = textField(input.contextSummary, 'Context summary', {min: 1, max: 800});
  const sourceCitation = textField(input.sourceCitation, 'Source citation', {min: 1, max: 400});
  const limitationsSummary = textField(input.limitationsSummary, 'Limitations summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-context.v1',
    public_slug: input.publicSlug,
    title,
    context_summary: contextSummary,
    source_citation: sourceCitation,
    limitations_summary: limitationsSummary,
    presented_as_doctrine: 0,
    human_reviewed: 1,
    status: 'REVIEWED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-context-review.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const entryId = `hom-ctx-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hom-cmd-${(await sha256Hex(`${input.requestId}\ncontext`)).slice(0, 32)}`;
  const result = {
    context_entry_id: entryId,
    public_slug: input.publicSlug,
    title,
    context_summary: contextSummary,
    source_citation: sourceCitation,
    limitations_summary: limitationsSummary,
    presented_as_doctrine: false,
    human_reviewed: true,
    status: 'REVIEWED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO homily_context_entries(
        id,public_slug,title,context_summary,source_citation,limitations_summary,presented_as_doctrine,human_reviewed,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,0,1,'REVIEWED','CATHOLIC',?)`
    ).bind(entryId, input.publicSlug, title, contextSummary, sourceCitation, limitationsSummary, contentHash),
    database.prepare(
      `INSERT INTO homily_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVIEW_CONTEXT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createHomilyResearchPacket(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Homily research packets are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Research packets require researcher authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.presentedAsDoctrine === true) invalid('Research packets may not be presented as doctrine');
  if (typeof input?.scripturePassageId !== 'string' || !ID_PATTERN.test(input.scripturePassageId)) invalid('Scripture passage is invalid');
  if (typeof input?.patristicPassageId !== 'string' || !ID_PATTERN.test(input.patristicPassageId)) invalid('Patristic passage is invalid');
  if (typeof input?.contextEntryId !== 'string' || !ID_PATTERN.test(input.contextEntryId)) invalid('Context entry is invalid');
  const scripture = await database.prepare(
    `SELECT id FROM homily_scripture_passages WHERE id=? AND status='ACTIVE' AND invented_or_conflated=0`
  ).bind(input.scripturePassageId).first();
  if (!scripture) throw new HttpError(404, 'Scripture passage not found');
  const patristic = await database.prepare(
    `SELECT id FROM homily_patristic_passages WHERE id=? AND status='ACTIVE'`
  ).bind(input.patristicPassageId).first();
  if (!patristic) throw new HttpError(404, 'Patristic passage not found');
  const context = await database.prepare(
    `SELECT id,human_reviewed,presented_as_doctrine FROM homily_context_entries WHERE id=? AND status='REVIEWED'`
  ).bind(input.contextEntryId).first();
  if (!context || Number(context.human_reviewed) !== 1 || Number(context.presented_as_doctrine) !== 0) {
    throw new HttpError(404, 'Reviewed context entry not found');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-research-packet.v1',
    public_slug: input.publicSlug,
    title,
    scripture_passage_id: scripture.id,
    patristic_passage_id: patristic.id,
    context_entry_id: context.id,
    presented_as_doctrine: 0,
    status: 'REVIEWED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.homily-research-packet-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const packetId = `hom-pkt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hom-cmd-${(await sha256Hex(`${input.requestId}\npacket`)).slice(0, 32)}`;
  const result = {
    packet_id: packetId,
    public_slug: input.publicSlug,
    title,
    scripture_passage_id: scripture.id,
    patristic_passage_id: patristic.id,
    context_entry_id: context.id,
    presented_as_doctrine: false,
    status: 'REVIEWED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO homily_research_packets(
        id,public_slug,title,scripture_passage_id,patristic_passage_id,context_entry_id,status,presented_as_doctrine,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'REVIEWED',0,'CATHOLIC',?)`
    ).bind(packetId, input.publicSlug, title, scripture.id, patristic.id, context.id, contentHash),
    database.prepare(
      `INSERT INTO homily_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_PACKET',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
