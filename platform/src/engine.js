import {createHash, randomBytes} from 'node:crypto';
import {canSee, PARTS} from './part-ii.js';
import {decryptPrivateNote, encryptPrivateNote} from './journal.js';

function fail(code) {
  return Object.assign(new Error(code), {code});
}

export function newId(prefix) {
  return `${prefix}_${randomBytes(8).toString('hex')}`;
}

function text(value, maximum = 240) {
  const clean = String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (clean.length < 1 || clean.length > maximum || clean.includes('@')) throw fail('invalid_text');
  return clean;
}

function cents(value) {
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 100000000) throw fail('invalid_amount');
  return amount;
}

function flag(value) {
  return value === 'yes' || value === '1' || value === 'on' ? 1 : 0;
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function enter(db, {label, station}, now) {
  const allowed = ['congregant', 'priest', 'sister', 'artisan', 'maker', 'family', 'seeker', 'orthodox', 'protestant', 'jewish', 'agnostic', 'other'];
  if (!allowed.includes(station)) throw fail('invalid_station');
  const userId = newId('usr');
  db.prepare('INSERT INTO users(id, label, station, created_at) VALUES (?, ?, ?, ?)').run(userId, text(label, 80), station, now);
  db.prepare('INSERT INTO preferences(user_id, announcements, public_name) VALUES (?, 1, 0)').run(userId);
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions(id, user_id, token_hash, created_at) VALUES (?, ?, ?, ?)')
    .run(newId('ses'), userId, hashToken(token), now);
  return {userId, token};
}

export function userForToken(db, token) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null;
  return db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`).get(hashToken(token)) || null;
}

function requireParish(db, parishId) {
  const parish = db.prepare('SELECT * FROM parishes WHERE id = ?').get(parishId);
  if (!parish) throw fail('unknown_parish');
  return parish;
}

function equalSplit(total, people) {
  const count = Math.max(1, people);
  const share = Math.floor(total / count);
  return {share, remainder: total - share * count};
}

export function act(db, user, action, fields, now, journalKey = null) {
  const id = user.id;
  if (action === 'join_parish') {
    requireParish(db, fields.parish_id);
    const home = flag(fields.home);
    if (home) db.prepare('UPDATE memberships SET home = 0 WHERE user_id = ?').run(id);
    db.prepare(`INSERT INTO memberships(id, user_id, parish_id, home, created_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, parish_id) DO UPDATE SET home = excluded.home`).run(newId('mem'), id, fields.parish_id, home, now);
  } else if (action === 'donate') {
    requireParish(db, fields.parish_id);
    const amount = cents(fields.amount_cents);
    const cadence = ['once', 'daily', 'weekly', 'monthly'].includes(fields.cadence) ? fields.cadence : null;
    if (!cadence) throw fail('invalid_cadence');
    const year = new Date(now * 1000).getUTCFullYear();
    const budget = db.prepare('SELECT cap_cents FROM giving_budgets WHERE user_id = ? AND year = ?').get(id, year);
    if (budget) {
      const used = db.prepare(`SELECT COALESCE(SUM(amount_cents), 0) AS n FROM donations
        WHERE user_id = ? AND created_at >= ?`).get(id, Date.UTC(year, 0, 1) / 1000).n;
      if (used + amount > budget.cap_cents) throw fail('budget_exceeded');
    }
    const donationId = newId('don');
    const donorRef = `donor_${randomBytes(4).toString('hex')}`;
    db.prepare(`INSERT INTO donations(id, user_id, parish_id, fund_id, campaign_id, amount_cents, cadence, anonymous, donor_ref, status, executed, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pledged_not_charged', 0, ?)`).run(
      donationId, id, fields.parish_id, fields.fund_id || null, fields.campaign_id || null, amount, cadence, flag(fields.anonymous), donorRef, now
    );
    if (fields.campaign_id) {
      db.prepare('UPDATE campaigns SET pledged_cents = pledged_cents + ? WHERE id = ? AND parish_id = ?')
        .run(amount, fields.campaign_id, fields.parish_id);
    }
    if (cadence !== 'once') {
      db.prepare(`INSERT INTO gift_schedules(id, user_id, parish_id, cadence, amount_cents, active, executed, created_at)
        VALUES (?, ?, ?, ?, ?, 1, 0, ?)`).run(newId('sch'), id, fields.parish_id, cadence, amount, now);
    }
  } else if (action === 'stop_schedule') {
    const changed = db.prepare('UPDATE gift_schedules SET active = 0 WHERE id = ? AND user_id = ?').run(fields.schedule_id, id);
    if (changed.changes !== 1) throw fail('not_found');
  } else if (action === 'budget') {
    const year = Number(fields.year);
    if (!Number.isSafeInteger(year) || year < 2020 || year > 2100) throw fail('invalid_year');
    db.prepare(`INSERT INTO giving_budgets(user_id, year, cap_cents) VALUES (?, ?, ?)
      ON CONFLICT(user_id, year) DO UPDATE SET cap_cents = excluded.cap_cents`).run(id, year, cents(fields.cap_cents));
  } else if (action === 'preferences') {
    db.prepare('UPDATE preferences SET announcements = ?, public_name = ? WHERE user_id = ?')
      .run(flag(fields.announcements), flag(fields.public_name), id);
  } else if (action === 'memorial') {
    requireParish(db, fields.parish_id);
    db.prepare(`INSERT INTO memorials(id, user_id, parish_id, honoree, amount_cents, status, executed, created_at)
      VALUES (?, ?, ?, ?, ?, 'pledged_not_charged', 0, ?)`).run(newId('meml'), id, fields.parish_id, text(fields.honoree), cents(fields.amount_cents), now);
  } else if (action === 'legacy') {
    if (!['bequest', 'estate', 'cemetery'].includes(fields.kind)) throw fail('invalid_kind');
    db.prepare('INSERT INTO legacy_inquiries(id, user_id, kind, note, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId('leg'), id, fields.kind, text(fields.note, 1000), now);
  } else if (action === 'register_rosary') {
    db.prepare(`INSERT INTO rosary_devices(id, user_id, serial, lighting_intent, connected, lighting_sent, created_at)
      VALUES (?, ?, ?, 'off', 0, 0, ?)`).run(newId('dev'), id, text(fields.serial, 40), now);
  } else if (action === 'lighting') {
    if (!['off', 'pray', 'group'].includes(fields.lighting_intent)) throw fail('invalid_lighting');
    const changed = db.prepare('UPDATE rosary_devices SET lighting_intent = ? WHERE id = ? AND user_id = ?')
      .run(fields.lighting_intent, fields.device_id, id);
    if (changed.changes !== 1) throw fail('not_found');
  } else if (action === 'pray') {
    if (!['joyful', 'sorrowful', 'glorious', 'luminous'].includes(fields.mystery)) throw fail('invalid_mystery');
    db.prepare('INSERT INTO prayer_sessions(id, user_id, group_id, mystery, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId('pray'), id, fields.group_id || null, fields.mystery, now);
  } else if (action === 'prayer_group') {
    if (!['private', 'parish'].includes(fields.kind)) throw fail('invalid_kind');
    db.prepare('INSERT INTO prayer_groups(id, owner_id, name, kind) VALUES (?, ?, ?, ?)')
      .run(newId('grp'), id, text(fields.name), fields.kind);
  } else if (action === 'reminder') {
    db.prepare('INSERT INTO prayer_reminders(id, user_id, when_label, delivered, created_at) VALUES (?, ?, ?, 0, ?)')
      .run(newId('rem'), id, text(fields.when_label, 80), now);
  } else if (action === 'mercy_request') {
    db.prepare(`INSERT INTO mercy_requests(id, user_id, kind, for_other, urgent, detail, status, contacted, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'submitted', 0, ?)`).run(
      newId('mrc'), id, text(fields.kind, 80), flag(fields.for_other), flag(fields.urgent), text(fields.detail, 1000), now
    );
  } else if (action === 'intention') {
    db.prepare('INSERT INTO prayer_intentions(id, user_id, body, created_at) VALUES (?, ?, ?, ?)')
      .run(newId('int'), id, text(fields.body, 500), now);
  } else if (action === 'volunteer') {
    const work = db.prepare('SELECT id FROM mercy_works WHERE id = ?').get(fields.work_id);
    if (!work) throw fail('unknown_work');
    db.prepare('INSERT INTO volunteer_signups(id, user_id, work_id, created_at) VALUES (?, ?, ?, ?)')
      .run(newId('vol'), id, fields.work_id, now);
  } else if (action === 'question') {
    db.prepare(`INSERT INTO theology_questions(id, user_id, body, status, created_at) VALUES (?, ?, ?, 'queued_for_human', ?)`)
      .run(newId('q'), id, text(fields.body, 1000), now);
  } else if (action === 'create_family') {
    const familyId = newId('fam');
    const code = randomBytes(4).toString('hex');
    db.prepare('INSERT INTO families(id, name, invite_code, owner_id) VALUES (?, ?, ?, ?)').run(familyId, text(fields.name), code, id);
    db.prepare(`INSERT INTO family_members(id, family_id, user_id, display, relation, parent_member_id, memorial)
      VALUES (?, ?, ?, ?, 'self', NULL, 0)`).run(newId('fm'), familyId, id, user.label);
  } else if (action === 'join_family') {
    const family = db.prepare('SELECT * FROM families WHERE invite_code = ?').get(text(fields.invite_code, 16));
    if (!family) throw fail('unknown_family');
    db.prepare(`INSERT INTO family_members(id, family_id, user_id, display, relation, parent_member_id, memorial)
      VALUES (?, ?, ?, ?, 'member', NULL, 0)`).run(newId('fm'), family.id, id, user.label);
  } else if (action === 'family_member') {
    const family = ownedFamily(db, id, fields.family_id);
    db.prepare(`INSERT INTO family_members(id, family_id, user_id, display, relation, parent_member_id, memorial)
      VALUES (?, ?, NULL, ?, ?, ?, ?)`).run(
      newId('fm'), family.id, text(fields.display), text(fields.relation, 40), fields.parent_member_id || null, flag(fields.memorial)
    );
  } else if (action === 'family_media') {
    const family = ownedFamily(db, id, fields.family_id);
    if (!['photo', 'video', 'record', 'youtube_unlisted'].includes(fields.kind)) throw fail('invalid_kind');
    const pointer = fields.kind === 'youtube_unlisted' ? youtubeId(fields.pointer) : text(fields.pointer, 120);
    db.prepare('INSERT INTO family_media(id, family_id, kind, title, pointer) VALUES (?, ?, ?, ?, ?)')
      .run(newId('media'), family.id, fields.kind, text(fields.title), pointer);
  } else if (action === 'family_event') {
    const family = ownedFamily(db, id, fields.family_id);
    db.prepare('INSERT INTO family_events(id, family_id, title, event_date) VALUES (?, ?, ?, ?)')
      .run(newId('evt'), family.id, text(fields.title), text(fields.event_date, 40));
  } else if (action === 'rsvp') {
    if (!['yes', 'no', 'maybe'].includes(fields.answer)) throw fail('invalid_answer');
    const event = memberEvent(db, id, fields.event_id);
    db.prepare(`INSERT INTO family_rsvps(id, event_id, user_id, answer) VALUES (?, ?, ?, ?)
      ON CONFLICT(event_id, user_id) DO UPDATE SET answer = excluded.answer`).run(newId('rsvp'), event.id, id, fields.answer);
  } else if (action === 'expense') {
    const event = memberEvent(db, id, fields.event_id);
    const amount = cents(fields.amount_cents);
    const people = db.prepare('SELECT COUNT(*) AS n FROM family_rsvps WHERE event_id = ? AND answer = ?').get(event.id, 'yes').n;
    const split = equalSplit(amount, people);
    db.prepare(`INSERT INTO family_expenses(id, event_id, title, amount_cents, share_cents, remainder_cents, executed)
      VALUES (?, ?, ?, ?, ?, ?, 0)`).run(newId('exp'), event.id, text(fields.title), amount, split.share, split.remainder);
  } else if (action === 'post') {
    const family = memberFamily(db, id, fields.family_id);
    db.prepare('INSERT INTO family_posts(id, family_id, user_id, body, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId('post'), family.id, id, text(fields.body, 1000), now);
  } else if (action === 'comment') {
    const post = db.prepare('SELECT * FROM family_posts WHERE id = ?').get(fields.post_id);
    if (!post) throw fail('not_found');
    memberFamily(db, id, post.family_id);
    db.prepare('INSERT INTO family_comments(id, post_id, user_id, body) VALUES (?, ?, ?, ?)')
      .run(newId('cmt'), post.id, id, text(fields.body, 500));
  } else if (action === 'ballot') {
    const family = ownedFamily(db, id, fields.family_id);
    db.prepare('INSERT INTO family_ballots(id, family_id, question, period) VALUES (?, ?, ?, ?)')
      .run(newId('bal'), family.id, text(fields.question), text(fields.period, 40));
  } else if (action === 'vote') {
    const ballot = db.prepare('SELECT * FROM family_ballots WHERE id = ?').get(fields.ballot_id);
    if (!ballot) throw fail('not_found');
    memberFamily(db, id, ballot.family_id);
    db.prepare(`INSERT INTO family_votes(id, ballot_id, user_id, choice) VALUES (?, ?, ?, ?)
      ON CONFLICT(ballot_id, user_id) DO UPDATE SET choice = excluded.choice`).run(newId('vote'), ballot.id, id, text(fields.choice, 80));
  } else if (action === 'add_cart') {
    const product = db.prepare('SELECT id FROM products WHERE id = ?').get(fields.product_id);
    if (!product) throw fail('unknown_product');
    const quantity = Number(fields.quantity);
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 20) throw fail('invalid_quantity');
    db.prepare(`INSERT INTO cart_lines(id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = excluded.quantity`).run(newId('cart'), id, product.id, quantity);
  } else if (action === 'checkout') {
    const lines = db.prepare(`SELECT c.quantity, p.* FROM cart_lines c JOIN products p ON p.id = c.product_id WHERE c.user_id = ?`).all(id);
    if (lines.length === 0) throw fail('empty_cart');
    const total = lines.reduce((sum, line) => sum + line.price_cents * line.quantity, 0);
    const orderId = newId('ord');
    db.prepare(`INSERT INTO orders(id, user_id, total_cents, status, checkout_activated, created_at)
      VALUES (?, ?, ?, 'intent_not_charged', 0, ?)`).run(orderId, id, total, now);
    for (const line of lines) {
      db.prepare('INSERT INTO order_lines(id, order_id, product_id, seller_label, quantity, amount_cents) VALUES (?, ?, ?, ?, ?, ?)')
        .run(newId('ol'), orderId, line.id, line.seller_label, line.quantity, line.price_cents * line.quantity);
    }
    db.prepare(`INSERT INTO shipments(id, order_id, status) VALUES (?, ?, 'not_shipped')`).run(newId('shp'), orderId);
    db.prepare('DELETE FROM cart_lines WHERE user_id = ?').run(id);
  } else if (action === 'support') {
    db.prepare('INSERT INTO support_tickets(id, user_id, topic, body, sent, created_at) VALUES (?, ?, ?, ?, 0, ?)')
      .run(newId('tix'), id, text(fields.topic, 80), text(fields.body, 1000), now);
  } else if (action === 'artisan_profile') {
    db.prepare(`INSERT INTO artisan_profiles(user_id, abilities, coach_label) VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET abilities = excluded.abilities, coach_label = excluded.coach_label`)
      .run(id, text(fields.abilities, 500), text(fields.coach_label, 80));
  } else if (action === 'assessment') {
    db.prepare('INSERT INTO skill_assessments(id, user_id, summary, created_at) VALUES (?, ?, ?, ?)')
      .run(newId('asm'), id, text(fields.summary, 1000), now);
  } else if (action === 'assignment') {
    const progress = Number(fields.progress);
    if (!Number.isSafeInteger(progress) || progress < 0 || progress > 100) throw fail('invalid_progress');
    db.prepare('INSERT INTO artisan_assignments(id, user_id, title, steps, progress) VALUES (?, ?, ?, ?, ?)')
      .run(newId('asg'), id, text(fields.title), text(fields.steps, 1000), progress);
  } else if (action === 'hours') {
    const minutes = Number(fields.minutes);
    if (!Number.isSafeInteger(minutes) || minutes < 1 || minutes > 1440) throw fail('invalid_minutes');
    db.prepare('INSERT INTO work_hours(id, user_id, minutes, work_date) VALUES (?, ?, ?, ?)')
      .run(newId('hrs'), id, minutes, text(fields.work_date, 40));
    db.prepare(`INSERT INTO earnings(id, user_id, amount_cents, status, created_at) VALUES (?, ?, ?, 'recorded_not_paid', ?)`)
      .run(newId('earn'), id, minutes, now);
  } else if (action === 'open_shop') {
    const slug = text(fields.slug, 40).toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (slug.length < 3) throw fail('invalid_slug');
    db.prepare('INSERT INTO maker_shops(user_id, shop_name, slug) VALUES (?, ?, ?)')
      .run(id, text(fields.shop_name), slug);
  } else if (action === 'wholesale') {
    const shop = db.prepare('SELECT slug FROM maker_shops WHERE slug = ?').get(fields.shop_slug);
    if (!shop) throw fail('unknown_shop');
    db.prepare('INSERT INTO wholesale_requests(id, user_id, shop_slug, note, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId('whl'), id, shop.slug, text(fields.note, 500), now);
  } else if (action === 'assist') {
    const category = db.prepare('SELECT * FROM service_categories WHERE id = ?').get(fields.category_id);
    if (!category) throw fail('unknown_category');
    const requestId = newId('asr');
    db.prepare(`INSERT INTO assistance_requests(id, user_id, category_id, for_other, detail, status, assignee_label, contacted, created_at)
      VALUES (?, ?, ?, ?, ?, 'submitted', 'Fixture local minister, not contacted', 0, ?)`).run(
      requestId, id, category.id, flag(fields.for_other), text(fields.detail, 1000), now
    );
    if (fields.when_label) {
      db.prepare('INSERT INTO appointments(id, request_id, when_label) VALUES (?, ?, ?)')
        .run(newId('apt'), requestId, text(fields.when_label, 80));
      db.prepare(`UPDATE assistance_requests SET status = 'scheduled_local' WHERE id = ?`).run(requestId);
    }
  } else if (action === 'vault_project') {
    const projectId = newId('prj');
    db.prepare('INSERT INTO vault_projects(id, owner_id, name) VALUES (?, ?, ?)').run(projectId, id, text(fields.name));
    db.prepare('INSERT INTO vault_members(project_id, user_id) VALUES (?, ?)').run(projectId, id);
    db.prepare('INSERT INTO vault_folders(id, project_id, name) VALUES (?, ?, ?)').run(newId('fld'), projectId, 'Designs');
  } else if (action === 'vault_folder') {
    vaultMember(db, id, fields.project_id);
    db.prepare('INSERT INTO vault_folders(id, project_id, name) VALUES (?, ?, ?)').run(newId('fld'), fields.project_id, text(fields.name));
  } else if (action === 'vault_document') {
    const folder = folderForMember(db, id, fields.folder_id);
    db.prepare(`INSERT INTO vault_documents(id, folder_id, title, body, version, approval, archived, updated_at)
      VALUES (?, ?, ?, ?, 1, 'pending', 0, ?)`).run(newId('doc'), folder.id, text(fields.title), text(fields.body, 4000), now);
  } else if (action === 'vault_revise') {
    const document = documentForMember(db, id, fields.document_id);
    db.prepare(`UPDATE vault_documents SET body = ?, version = version + 1, approval = 'pending', updated_at = ? WHERE id = ?`)
      .run(text(fields.body, 4000), now, document.id);
  } else if (action === 'vault_approve') {
    if (!['approved_local', 'rejected_local'].includes(fields.approval)) throw fail('invalid_approval');
    const document = documentForMember(db, id, fields.document_id);
    db.prepare('UPDATE vault_documents SET approval = ?, updated_at = ? WHERE id = ?').run(fields.approval, now, document.id);
  } else if (action === 'vault_archive') {
    const document = documentForMember(db, id, fields.document_id);
    db.prepare('UPDATE vault_documents SET archived = 1, updated_at = ? WHERE id = ?').run(now, document.id);
  } else if (action === 'part_submit') {
    const spec = PARTS.find((item) => item.n === Number(fields.part) && item.slug === fields.slug);
    if (!spec) throw fail('unknown_part');
    if (!canSee(user.station, spec.audience)) throw fail('station_blocked');
    let detail = text(fields.detail, 4000);
    if (spec.n === 16 || spec.n === 44) detail = encryptPrivateNote(detail, journalKey, id);
    db.prepare(`INSERT INTO part_entries(id, part, user_id, title, detail, status, sent, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)`).run(newId('pte'), spec.n, id, text(fields.title, 120), detail, spec.status, now);
  } else {
    throw fail('unknown_action');
  }
}

export function entryDetail(entry, userId, journalKey) {
  if (entry.part !== 16 && entry.part !== 44) return entry.detail;
  return decryptPrivateNote(entry.detail, journalKey, userId);
}

function ownedFamily(db, userId, familyId) {
  const family = db.prepare('SELECT * FROM families WHERE id = ? AND owner_id = ?').get(familyId, userId);
  if (!family) throw fail('not_found');
  return family;
}

function memberFamily(db, userId, familyId) {
  const family = db.prepare(`SELECT f.* FROM families f JOIN family_members m ON m.family_id = f.id
    WHERE f.id = ? AND m.user_id = ?`).get(familyId, userId);
  if (!family) throw fail('not_found');
  return family;
}

function memberEvent(db, userId, eventId) {
  const event = db.prepare('SELECT * FROM family_events WHERE id = ?').get(eventId);
  if (!event) throw fail('not_found');
  memberFamily(db, userId, event.family_id);
  return event;
}

function vaultMember(db, userId, projectId) {
  const row = db.prepare('SELECT 1 AS ok FROM vault_members WHERE project_id = ? AND user_id = ?').get(projectId, userId);
  if (!row) throw fail('not_found');
}

function folderForMember(db, userId, folderId) {
  const folder = db.prepare('SELECT * FROM vault_folders WHERE id = ?').get(folderId);
  if (!folder) throw fail('not_found');
  vaultMember(db, userId, folder.project_id);
  return folder;
}

function documentForMember(db, userId, documentId) {
  const document = db.prepare(`SELECT d.*, f.project_id FROM vault_documents d JOIN vault_folders f ON f.id = d.folder_id WHERE d.id = ?`).get(documentId);
  if (!document) throw fail('not_found');
  vaultMember(db, userId, document.project_id);
  return document;
}

function youtubeId(value) {
  const id = String(value ?? '').trim();
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) throw fail('invalid_video');
  return id;
}

export function statementCsv(db, userId, year) {
  const start = Date.UTC(year, 0, 1) / 1000;
  const end = Date.UTC(year + 1, 0, 1) / 1000;
  const rows = db.prepare(`SELECT d.created_at, p.name AS parish, d.amount_cents, d.cadence, d.donor_ref, d.status
    FROM donations d JOIN parishes p ON p.id = d.parish_id
    WHERE d.user_id = ? AND d.created_at >= ? AND d.created_at < ? ORDER BY d.created_at`).all(userId, start, end);
  const lines = ['disclaimer,This is a local pledge record. No contribution was charged or received.', 'parish,amount_cents,cadence,donor_ref,status'];
  for (const row of rows) lines.push([row.parish, row.amount_cents, row.cadence, row.donor_ref, row.status].map(csvCell).join(','));
  return lines.join('\n');
}

function csvCell(value) {
  const textValue = String(value ?? '');
  const guarded = /^[=+\-@\t\r]/.test(textValue) ? `'${textValue}` : textValue;
  return `"${guarded.replaceAll('"', '""')}"`;
}
