import {readFile} from 'node:fs/promises';
import {extname, join, normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {act, enter, entryDetail, statementCsv, userForToken} from './engine.js';
import {journalKeyFrom} from './journal.js';
import {canSee, guideMatches, partBySlug, visibleParts} from './part-ii.js';
import {
  assistPage,
  artisanPage,
  commercePage,
  documentPage,
  familyPage,
  guidePage,
  homePage,
  installPage,
  layout,
  makerStorePage,
  makersPage,
  myworksPage,
  offertoryPage,
  rosaryPage,
  toolPage,
  toolsPage,
  vaultPage
} from './pages.js';

const PUBLIC_ROOT = fileURLToPath(new URL('../../public/', import.meta.url));
const TYPES = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json'};

function page(body, status = 200) {
  return new Response(body, {status, headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff'}});
}

function redirect(location, cookie) {
  const headers = {'location': location, 'cache-control': 'no-store'};
  if (cookie) headers['set-cookie'] = cookie;
  return new Response(null, {status: 303, headers});
}

function cookieValue(request) {
  const header = request.headers.get('cookie') || '';
  const match = header.match(/(?:^|;\s*)ark_session=([a-f0-9]{64})/);
  return match ? match[1] : '';
}

function assertOrigin(request, env) {
  const origin = request.headers.get('origin');
  if (origin === env.PLATFORM_ORIGIN) return;
  const loopback = env.EXECUTION_ENVIRONMENT === 'local' && new URL(request.url).hostname === '127.0.0.1' && (origin === null || origin === 'null');
  if (loopback && !(request.headers.get('content-type') || '').includes('application/json')) return;
  throw Object.assign(new Error('origin_rejected'), {code: 'origin_rejected'});
}

async function fieldsOf(request) {
  const form = await request.formData();
  return Object.fromEntries([...form.entries()].map(([key, value]) => [key, String(value)]));
}

export function createApp(db, env, {now}) {
  const clock = typeof now === 'function' ? now : () => now;
  const journalKey = journalKeyFrom(env.JOURNAL_KEY_B64);
  return {
    async fetch(request) {
      const url = new URL(request.url);
      try {
        if (url.pathname === '/platform.css') return fileResponse(new URL('../ui/platform.css', import.meta.url), 'text/css; charset=utf-8');
        if (url.pathname === '/platform.webmanifest') return fileResponse(new URL('../ui/platform.webmanifest', import.meta.url), 'application/manifest+json');
        const user = userForToken(db, cookieValue(request));
        if (request.method === 'POST') {
          assertOrigin(request, env);
          const fields = await fieldsOf(request);
          if (url.pathname === '/local/enter') {
            const session = enter(db, fields, clock());
            const secure = env.PLATFORM_ORIGIN.startsWith('https:');
            return redirect('/platform', `ark_session=${session.token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secure ? '; Secure' : ''}`);
          }
          if (!user) return page(layout({title: 'Sign in required', user: null, notice: 'Continue on this device first.', body: ''}), 401);
          act(db, user, fields.action, fields, clock(), journalKey);
          return redirect(url.pathname);
        }
        if (request.method !== 'GET' && request.method !== 'HEAD') return page(layout({title: 'Not available', user, notice: 'That method is not available.', body: ''}), 405);
        const rendered = render(db, user, url, clock, journalKey);
        if (rendered) return rendered;
        return servePublic(url.pathname);
      } catch (error) {
        const code = error.code || 'internal';
        const status = code === 'origin_rejected' || code === 'station_blocked' ? 403 : code === 'not_found' || code === 'unknown_parish' ? 404 : 400;
        return page(layout({title: 'Please review', user: userForToken(db, cookieValue(request)), notice: code, body: ''}), status);
      }
    }
  };
}

function render(db, user, url, clock, journalKey) {
  const notice = url.searchParams.get('notice') || '';
  if (url.pathname === '/platform') return page(layout({title: "Nyah's Ark platform", user, notice, body: homePage()}));
  if (url.pathname === '/install') return page(layout({title: 'Install', user, notice, body: installPage()}));
  if (url.pathname === '/offertory/statement.csv') {
    if (!user) return page(layout({title: 'Statement', user, notice: 'Continue on this device first.', body: ''}), 401);
    const year = new Date(clock() * 1000).getUTCFullYear();
    return new Response(statementCsv(db, user.id, year), {headers: {'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store'}});
  }
  if (url.pathname === '/offertory') return page(layout({title: 'Offertory', user, notice, body: user ? offertoryPage(offertoryData(db, user, url)) : ''}));
  if (url.pathname === '/rosary') return page(layout({title: 'Sarahian Rosary', user, notice, body: user ? rosaryPage(rosaryData(db, user)) : ''}));
  if (url.pathname === '/myworks') return page(layout({title: 'MyWorks', user, notice, body: user ? myworksPage(myworksData(db, user)) : ''}));
  if (url.pathname === '/family') return page(layout({title: 'FamilyTies', user, notice, body: user ? familyPage(familyData(db, user)) : ''}));
  if (url.pathname === '/commerce') return page(layout({title: 'Catholic commerce', user, notice, body: user ? commercePage(commerceData(db, user, url)) : ''}));
  if (url.pathname === '/artisans') return page(layout({title: 'Inclusive artisans', user, notice, body: user ? artisanPage(artisanData(db, user)) : ''}));
  if (url.pathname === '/makers') return page(layout({title: 'Catholic makers', user, notice, body: user ? makersPage(makersData(db)) : ''}));
  if (url.pathname.startsWith('/makers/')) {
    const shop = db.prepare('SELECT * FROM maker_shops WHERE slug = ?').get(decodeURIComponent(url.pathname.slice('/makers/'.length)));
    if (!shop) return null;
    const products = db.prepare(`SELECT * FROM products WHERE seller_label = ?`).all(shop.shop_name);
    return page(layout({title: shop.shop_name, user, notice, body: makerStorePage(shop, products)}));
  }
  if (url.pathname === '/assist') return page(layout({title: 'Parish assistance', user, notice, body: user ? assistPage(assistData(db, user)) : ''}));
  if (url.pathname === '/tools') return page(layout({title: 'Tools', user, notice, body: toolsPage(visibleParts(user?.station))}));
  if (url.pathname === '/guide') {
    const query = url.searchParams.get('q') || '';
    return page(layout({title: 'Guide', user, notice, body: guidePage(query, guideMatches(user?.station, query))}));
  }
  const tool = url.pathname.startsWith('/tools/') ? partBySlug(decodeURIComponent(url.pathname.slice('/tools/'.length))) : null;
  if (tool) return page(layout({title: tool.title, user, notice, body: toolView(db, user, tool, journalKey)}));
  if (url.pathname === '/vault') return page(layout({title: 'Project Vault', user, notice, body: user ? vaultPage(vaultData(db, user, url)) : ''}));
  if (url.pathname.startsWith('/vault/documents/')) {
    if (!user) return page(layout({title: 'Document', user, notice: 'Continue on this device first.', body: ''}), 401);
    const id = decodeURIComponent(url.pathname.slice('/vault/documents/'.length));
    const doc = db.prepare(`SELECT d.* FROM vault_documents d
      JOIN vault_folders f ON f.id = d.folder_id
      JOIN vault_members m ON m.project_id = f.project_id
      WHERE d.id = ? AND m.user_id = ?`).get(id, user.id);
    if (!doc) return page(layout({title: 'Document', user, notice: 'not_found', body: ''}), 404);
    return page(layout({title: doc.title, user, notice, body: documentPage(doc)}));
  }
  return null;
}

function toolView(db, user, spec, journalKey) {
  const allowed = Boolean(user && canSee(user.station, spec.audience));
  const library = db.prepare('SELECT title, body FROM part_library WHERE part = ? ORDER BY id').all(spec.n);
  const entries = allowed
    ? db.prepare('SELECT * FROM part_entries WHERE part = ? AND user_id = ? ORDER BY created_at DESC').all(spec.n, user.id).map((row) => ({
      ...row,
      shown: shownDetail(row, user.id, journalKey)
    }))
    : [];
  const funds = spec.n === 27 && allowed ? db.prepare('SELECT name, received_cents FROM funds ORDER BY name').all() : [];
  return toolPage(spec, library, entries, allowed, funds);
}

function shownDetail(entry, userId, journalKey) {
  try {
    return entryDetail(entry, userId, journalKey);
  } catch {
    return 'This private note cannot be read on this preview.';
  }
}

function offertoryData(db, user, url) {
  const country = (url.searchParams.get('country') || '').toUpperCase();
  const parishes = country
    ? db.prepare('SELECT * FROM parishes WHERE country = ? ORDER BY name').all(country)
    : db.prepare('SELECT * FROM parishes ORDER BY name').all();
  return {
    country,
    parishes,
    allParishes: db.prepare('SELECT * FROM parishes ORDER BY name').all(),
    funds: db.prepare('SELECT * FROM funds ORDER BY name').all(),
    campaigns: db.prepare('SELECT * FROM campaigns ORDER BY name').all(),
    memberships: db.prepare(`SELECT p.name, m.home FROM memberships m JOIN parishes p ON p.id = m.parish_id WHERE m.user_id = ?`).all(user.id),
    donations: db.prepare('SELECT * FROM donations WHERE user_id = ? ORDER BY created_at DESC').all(user.id),
    schedules: db.prepare('SELECT * FROM gift_schedules WHERE user_id = ? ORDER BY created_at DESC').all(user.id),
    announcements: db.prepare('SELECT * FROM announcements').all(),
    preferences: db.prepare('SELECT * FROM preferences WHERE user_id = ?').get(user.id),
    cemeteries: db.prepare('SELECT * FROM cemetery_resources').all()
  };
}

function rosaryData(db, user) {
  return {
    devices: db.prepare('SELECT * FROM rosary_devices WHERE user_id = ?').all(user.id),
    groups: db.prepare('SELECT * FROM prayer_groups WHERE owner_id = ?').all(user.id),
    sessions: db.prepare('SELECT * FROM prayer_sessions WHERE user_id = ? ORDER BY created_at DESC').all(user.id),
    reminders: db.prepare('SELECT * FROM prayer_reminders WHERE user_id = ?').all(user.id),
    participation: db.prepare('SELECT * FROM prayer_participation WHERE id = ?').get('part_world')
  };
}

function myworksData(db, user) {
  return {
    requests: db.prepare('SELECT * FROM mercy_requests WHERE user_id = ? ORDER BY created_at DESC').all(user.id),
    works: db.prepare('SELECT * FROM mercy_works ORDER BY set_name, title').all(),
    testimonies: db.prepare('SELECT * FROM testimonies').all(),
    questions: db.prepare('SELECT * FROM theology_questions WHERE user_id = ?').all(user.id)
  };
}

function familyData(db, user) {
  const families = db.prepare(`SELECT DISTINCT f.* FROM families f JOIN family_members m ON m.family_id = f.id WHERE m.user_id = ?`).all(user.id);
  return {
    families: families.map((family) => ({
      ...family,
      members: db.prepare('SELECT * FROM family_members WHERE family_id = ?').all(family.id),
      media: db.prepare('SELECT * FROM family_media WHERE family_id = ?').all(family.id)
    })),
    events: db.prepare(`SELECT e.* FROM family_events e JOIN family_members m ON m.family_id = e.family_id WHERE m.user_id = ?`).all(user.id),
    expenses: db.prepare(`SELECT x.* FROM family_expenses x JOIN family_events e ON e.id = x.event_id
      JOIN family_members m ON m.family_id = e.family_id WHERE m.user_id = ?`).all(user.id),
    posts: db.prepare(`SELECT p.* FROM family_posts p JOIN family_members m ON m.family_id = p.family_id WHERE m.user_id = ?`).all(user.id),
    ballots: db.prepare(`SELECT b.* FROM family_ballots b JOIN family_members m ON m.family_id = b.family_id WHERE m.user_id = ?`).all(user.id)
  };
}

function commerceData(db, user, url) {
  const category = url.searchParams.get('category') || '';
  const saint = url.searchParams.get('saint') || '';
  const max = url.searchParams.get('max') || '';
  const filters = ['1 = 1'];
  const params = [];
  if (category) { filters.push('category = ?'); params.push(category); }
  if (saint) { filters.push('saint = ?'); params.push(saint); }
  if (max) { filters.push('price_cents <= ?'); params.push(Number(max)); }
  return {
    category, saint, max,
    products: db.prepare(`SELECT * FROM products WHERE ${filters.join(' AND ')} ORDER BY title`).all(...params),
    cart: db.prepare(`SELECT c.quantity, p.title, p.seller_label FROM cart_lines c JOIN products p ON p.id = c.product_id WHERE c.user_id = ?`).all(user.id),
    orders: db.prepare(`SELECT o.*, s.status AS shipment FROM orders o JOIN shipments s ON s.order_id = o.id WHERE o.user_id = ?`).all(user.id)
  };
}

function artisanData(db, user) {
  return {
    assignments: db.prepare('SELECT * FROM artisan_assignments WHERE user_id = ?').all(user.id),
    earnings: db.prepare('SELECT COALESCE(SUM(amount_cents), 0) AS n FROM earnings WHERE user_id = ?').get(user.id).n
  };
}

function makersData(db) {
  return {shops: db.prepare('SELECT * FROM maker_shops ORDER BY shop_name').all()};
}

function assistData(db, user) {
  return {
    categories: db.prepare('SELECT * FROM service_categories ORDER BY name, subcategory').all(),
    requests: db.prepare(`SELECT r.*, c.name, a.when_label FROM assistance_requests r
      JOIN service_categories c ON c.id = r.category_id
      LEFT JOIN appointments a ON a.request_id = r.id
      WHERE r.user_id = ? ORDER BY r.created_at DESC`).all(user.id)
  };
}

function vaultData(db, user, url) {
  const query = url.searchParams.get('q') || '';
  const projects = db.prepare(`SELECT p.* FROM vault_projects p JOIN vault_members m ON m.project_id = p.id WHERE m.user_id = ?`).all(user.id);
  const documents = db.prepare(`SELECT d.* FROM vault_documents d
    JOIN vault_folders f ON f.id = d.folder_id
    JOIN vault_members m ON m.project_id = f.project_id
    WHERE m.user_id = ? AND (? = '' OR d.title LIKE ? OR d.body LIKE ?)
    ORDER BY d.updated_at DESC`).all(user.id, query, `%${query}%`, `%${query}%`);
  return {
    query,
    projects: projects.map((project) => ({...project, folders: db.prepare('SELECT * FROM vault_folders WHERE project_id = ?').all(project.id)})),
    documents
  };
}

async function fileResponse(url, type) {
  const body = await readFile(url);
  return new Response(body, {headers: {'content-type': type, 'cache-control': 'no-store'}});
}

async function servePublic(pathname) {
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const full = normalize(join(PUBLIC_ROOT, relative));
  if (!full.startsWith(normalize(PUBLIC_ROOT))) return page(layout({title: 'Not found', user: null, notice: 'not_found', body: ''}), 404);
  try {
    const body = await readFile(full);
    return new Response(body, {headers: {'content-type': TYPES[extname(full)] || 'application/octet-stream', 'x-content-type-options': 'nosniff'}});
  } catch {
    return page(layout({title: 'Not found', user: null, notice: 'not_found', body: ''}), 404);
  }
}
