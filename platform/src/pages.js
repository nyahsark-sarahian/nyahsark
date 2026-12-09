const NAV = [
  ['/platform', 'Home'],
  ['/offertory', 'Offertory'],
  ['/rosary', 'Rosary'],
  ['/myworks', 'MyWorks'],
  ['/family', 'FamilyTies'],
  ['/commerce', 'Shop'],
  ['/artisans', 'Artisans'],
  ['/makers', 'Makers'],
  ['/assist', 'Assist'],
  ['/vault', 'Vault'],
  ['/tools', 'Tools'],
  ['/guide', 'Guide']
];

export function escapeHtml(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function money(cents) {
  return `$${(Number(cents) / 100).toFixed(2)}`;
}

export function layout({title, user, notice, body}) {
  const links = NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#63295f">
  <link rel="manifest" href="/platform.webmanifest">
  <title>${escapeHtml(title)} | Nyah's Ark</title>
  <link rel="stylesheet" href="/site.css">
  <link rel="stylesheet" href="/platform.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <div class="topline">Local platform · no charges, messages, or hardware control</div>
  <header class="header"><nav class="wrap nav" aria-label="Platform"><a class="wordmark" href="/platform">Nyah's Ark</a><div class="navlinks">${links}</div></nav></header>
  <main id="main" class="wrap platform">
    <p class="eyebrow">${user ? escapeHtml(user.label) + ' · ' + escapeHtml(user.station) : 'Local member'}</p>
    <h1>${escapeHtml(title)}</h1>
    ${notice ? `<p class="status" role="status">${escapeHtml(notice)}</p>` : ''}
    ${user ? '' : enterForm()}
    ${body}
  </main>
</body>
</html>`;
}

function enterForm() {
  return `<form method="post" action="/local/enter">
    <label>Display name<input name="label" required maxlength="80" autocomplete="nickname"></label>
    <label>How you will use the platform<select name="station">
      <option value="congregant">Congregant</option>
      <option value="priest">Priest</option>
      <option value="sister">Sister or brother</option>
      <option value="artisan">Artisan</option>
      <option value="maker">Independent maker</option>
      <option value="family">Family member</option>
      <option value="seeker">Seeker</option>
      <option value="orthodox">Orthodox</option>
      <option value="protestant">Protestant</option>
      <option value="jewish">Jewish</option>
      <option value="agnostic">Agnostic</option>
      <option value="other">Another station</option>
    </select></label>
    <button class="button" type="submit">Continue on this device</button>
    <p class="small">No password is stored. This session stays on this local preview.</p>
  </form>`;
}

function options(rows, valueKey, labelKey) {
  return rows.map((row) => `<option value="${escapeHtml(row[valueKey])}">${escapeHtml(row[labelKey])}</option>`).join('');
}

export function homePage() {
  const cards = [
    ['1', 'Offertory', '/offertory', 'Parish giving, schedules, statements, and pastoral resources.'],
    ['2', 'Sarahian Rosary', '/rosary', 'Prayer, groups, and a device record that does not control hardware.'],
    ['3', 'MyWorks', '/myworks', 'Works of Mercy, intentions, and local pastoral requests.'],
    ['4', 'FamilyTies', '/family', 'A private family archive, calendar, and ballot.'],
    ['5', 'Commerce', '/commerce', 'Religious goods with the seller named and checkout left uncharged.'],
    ['6', 'Artisans', '/artisans', 'Accessible work records, steps, hours, and unpaid earnings notes.'],
    ['7', 'Makers', '/makers', 'Independent Catholic storefronts and wholesale requests.'],
    ['8', 'Parish assistance', '/assist', 'Ten service categories routed to a local record only.'],
    ['9', 'Project Vault', '/vault', 'Private project folders, versions, and approvals.']
  ];
  return `<div class="categories">${cards.map(([number, title, href, copy]) => `<a class="card" href="${href}"><p class="number">${number}</p><h2>${title}</h2><p>${copy}</p></a>`).join('')}</div>
  <p><a href="/tools">Open tools 10 through 50</a> · <a href="/guide">Ask the local guide</a></p>
  <p><a href="/install">Install this platform on a phone home screen</a></p>`;
}

export function offertoryPage(data) {
  return `<section><h2>Find a parish</h2>
    <form method="get"><label>Country<input name="country" value="${escapeHtml(data.country)}" maxlength="2"></label><button class="button light" type="submit">Search</button></form>
    <ul>${data.parishes.map((parish) => `<li><strong>${escapeHtml(parish.name)}</strong>, ${escapeHtml(parish.city)} ${escapeHtml(parish.country)}<br>Mass: ${escapeHtml(parish.mass_schedule)}<br>Confession: ${escapeHtml(parish.confession_schedule)}</li>`).join('')}</ul>
  </section>
  <form method="post"><input type="hidden" name="action" value="join_parish"><label>Parish<select name="parish_id">${options(data.parishes, 'id', 'name')}</select></label><label><input type="checkbox" name="home" value="yes"> Home parish</label><button class="button">Register this parish</button></form>
  <h2>Your parishes</h2><ul>${data.memberships.map((row) => `<li>${escapeHtml(row.name)}${row.home ? ' · home' : ''}</li>`).join('') || '<li>None yet.</li>'}</ul>
  <h2>Give</h2>
  <form method="post"><input type="hidden" name="action" value="donate">
    <label>Parish<select name="parish_id">${options(data.allParishes, 'id', 'name')}</select></label>
    <label>Fund<select name="fund_id"><option value="">Undesignated</option>${options(data.funds, 'id', 'name')}</select></label>
    <label>Campaign<select name="campaign_id"><option value="">None</option>${options(data.campaigns, 'id', 'name')}</select></label>
    <label>Amount in cents<input name="amount_cents" inputmode="numeric" required></label>
    <label>Cadence<select name="cadence"><option value="once">One time</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label>
    <label><input type="checkbox" name="anonymous" value="yes"> Anonymous public donor reference</label>
    <button class="button">Record a pledge</button>
    <p class="small">A pledge is not a charge. No bank or card is contacted.</p>
  </form>
  <h2>Campaign progress</h2><ul>${data.campaigns.map((row) => `<li>${escapeHtml(row.name)}: pledged ${money(row.pledged_cents)} of ${money(row.goal_cents)}. Received ${money(row.received_cents)}.</li>`).join('')}</ul>
  <h2>Your pledges</h2><ul>${data.donations.map((row) => `<li>${escapeHtml(row.donor_ref)} · ${money(row.amount_cents)} · ${escapeHtml(row.cadence)} · ${row.anonymous ? 'anonymous' : 'named on your statement'}</li>`).join('') || '<li>None yet.</li>'}</ul>
  <p><a href="/offertory/statement.csv">Download this year's pledge statement</a></p>
  <h2>Future gifts</h2><ul>${data.schedules.map((row) => `<li>${escapeHtml(row.cadence)} ${money(row.amount_cents)} ${row.active ? 'active' : 'stopped'}<form method="post"><input type="hidden" name="action" value="stop_schedule"><input type="hidden" name="schedule_id" value="${escapeHtml(row.id)}"><button class="button light" type="submit">Stop</button></form></li>`).join('') || '<li>None.</li>'}</ul>
  <form method="post"><input type="hidden" name="action" value="budget"><label>Year<input name="year" value="2026" required></label><label>Cap in cents<input name="cap_cents" required></label><button class="button light">Save giving budget</button></form>
  <h2>Announcements</h2>${data.preferences.announcements ? `<ul>${data.announcements.map((row) => `<li><strong>${escapeHtml(row.title)}</strong> ${escapeHtml(row.body)}</li>`).join('')}</ul>` : '<p>Announcements are hidden by your preference.</p>'}
  <form method="post"><input type="hidden" name="action" value="preferences"><label><input type="checkbox" name="announcements" value="yes" ${data.preferences.announcements ? 'checked' : ''}> Parish announcements</label><label><input type="checkbox" name="public_name" value="yes" ${data.preferences.public_name ? 'checked' : ''}> Show my display name on public pledge lists</label><button class="button light">Save preferences</button></form>
  <h2>Memorial, estate, and cemetery</h2>
  <form method="post"><input type="hidden" name="action" value="memorial"><label>Parish<select name="parish_id">${options(data.allParishes, 'id', 'name')}</select></label><label>Honoree<input name="honoree" required></label><label>Amount in cents<input name="amount_cents" required></label><button class="button light">Record a memorial pledge</button></form>
  <form method="post"><input type="hidden" name="action" value="legacy"><label>Kind<select name="kind"><option value="bequest">Charitable bequest</option><option value="estate">Estate planning question</option><option value="cemetery">Cemetery stewardship</option></select></label><label>Note<textarea name="note" required></textarea></label><button class="button light">Save a private inquiry</button></form>
  <ul>${data.cemeteries.map((row) => `<li>${escapeHtml(row.name)}, ${escapeHtml(row.city)} ${escapeHtml(row.country)}</li>`).join('')}</ul>
  <p class="small">Estate and cemetery pages are resource records. They are not legal, tax, or burial advice.</p>`;
}

export function rosaryPage(data) {
  return `<p>Choose a set of mysteries and pray at your own pace. This page does not light a physical rosary or send a reminder.</p>
  <p>Fixture worldwide participation count: ${escapeHtml(data.participation.fixture_count)}. This is not a live network.</p>
  <form method="post"><input type="hidden" name="action" value="register_rosary"><label>Device serial<input name="serial" required></label><button class="button">Register a rosary record</button></form>
  <ul>${data.devices.map((row) => `<li>${escapeHtml(row.serial)} · connected ${row.connected} · lighting ${escapeHtml(row.lighting_intent)} · sent ${row.lighting_sent}
    <form method="post"><input type="hidden" name="action" value="lighting"><input type="hidden" name="device_id" value="${escapeHtml(row.id)}"><label>Lighting intent<select name="lighting_intent"><option>off</option><option>pray</option><option>group</option></select></label><button class="button light">Save intent</button></form></li>`).join('') || '<li>No device record.</li>'}</ul>
  <form method="post"><input type="hidden" name="action" value="prayer_group"><label>Group name<input name="name" required></label><label>Kind<select name="kind"><option value="private">Private</option><option value="parish">Parish</option></select></label><button class="button light">Create a prayer group</button></form>
  <form method="post"><input type="hidden" name="action" value="pray"><label>Mystery<select name="mystery"><option value="joyful">Joyful</option><option value="sorrowful">Sorrowful</option><option value="glorious">Glorious</option><option value="luminous">Luminous</option></select></label><label>Group<select name="group_id"><option value="">Alone</option>${options(data.groups, 'id', 'name')}</select></label><button class="button">Begin this mystery</button></form>
  <ul>${data.sessions.map((row) => `<li>${escapeHtml(row.mystery)}</li>`).join('')}</ul>
  <form method="post"><input type="hidden" name="action" value="reminder"><label>When<input name="when_label" required placeholder="Sunday evening"></label><button class="button light">Keep a reminder on this device</button></form>
  <ul>${data.reminders.map((row) => `<li>${escapeHtml(row.when_label)} · delivered ${row.delivered}</li>`).join('')}</ul>`;
}

export function myworksPage(data) {
  return `<p>Requests stay on this preview. No priest, sister, or parish is contacted.</p>
  <form method="post"><input type="hidden" name="action" value="mercy_request"><label>Need<input name="kind" required></label><label>Detail<textarea name="detail" required></textarea></label><label><input type="checkbox" name="for_other" value="yes"> This is for someone else</label><label><input type="checkbox" name="urgent" value="yes"> Urgent</label><button class="button">Submit a local request</button></form>
  <ul>${data.requests.map((row) => `<li>${escapeHtml(row.kind)} · ${escapeHtml(row.status)} · contacted ${row.contacted}</li>`).join('')}</ul>
  <form method="post"><input type="hidden" name="action" value="intention"><label>Prayer intention<textarea name="body" required></textarea></label><button class="button light">Save an intention</button></form>
  <h2>Works of Mercy</h2>
  <ul>${data.works.map((row) => `<li>${escapeHtml(row.set_name)}: ${escapeHtml(row.title)} <form method="post"><input type="hidden" name="action" value="volunteer"><input type="hidden" name="work_id" value="${escapeHtml(row.id)}"><button class="button light">Volunteer</button></form></li>`).join('')}</ul>
  <h2>Fixture testimony</h2><ul>${data.testimonies.map((row) => `<li><strong>${escapeHtml(row.title)}</strong> ${escapeHtml(row.body)}</li>`).join('')}</ul>
  <form method="post"><input type="hidden" name="action" value="question"><label>Theological question<textarea name="body" required></textarea></label><button class="button light">Queue for a human</button></form>
  <ul>${data.questions.map((row) => `<li>${escapeHtml(row.status)}: ${escapeHtml(row.body)}</li>`).join('')}</ul>
  <p><a href="/install">Install MyWorks on an iPhone or Android home screen</a></p>`;
}

export function familyPage(data) {
  return `<form method="post"><input type="hidden" name="action" value="create_family"><label>Family name<input name="name" required></label><button class="button">Start a private family</button></form>
  <form method="post"><input type="hidden" name="action" value="join_family"><label>Invite code<input name="invite_code" required></label><button class="button light">Join with an invite</button></form>
  ${data.families.map((family) => `<section><h2>${escapeHtml(family.name)}</h2><p>Invite code ${escapeHtml(family.invite_code)}</p>
    <ul>${family.members.map((member) => `<li>${escapeHtml(member.display)} · ${escapeHtml(member.relation)}${member.memorial ? ' · memorial profile' : ''}</li>`).join('')}</ul>
    <form method="post"><input type="hidden" name="action" value="family_member"><input type="hidden" name="family_id" value="${escapeHtml(family.id)}"><label>Name<input name="display" required></label><label>Relation<input name="relation" required></label><label>Parent record<input name="parent_member_id" value=""></label><label><input type="checkbox" name="memorial" value="yes"> Memorial profile</label><button class="button light">Add a person</button></form>
    <form method="post"><input type="hidden" name="action" value="family_media"><input type="hidden" name="family_id" value="${escapeHtml(family.id)}"><label>Title<input name="title" required></label><label>Kind<select name="kind"><option value="photo">Photo</option><option value="video">Video</option><option value="record">Record</option><option value="youtube_unlisted">Unlisted YouTube id</option></select></label><label>Pointer<input name="pointer" required></label><button class="button light">Save a media record</button></form>
    <ul>${family.media.map((item) => `<li>${escapeHtml(item.kind)}: ${escapeHtml(item.title)}</li>`).join('')}</ul>
    <form method="post"><input type="hidden" name="action" value="family_event"><input type="hidden" name="family_id" value="${escapeHtml(family.id)}"><label>Event<input name="title" required></label><label>Date<input name="event_date" required></label><button class="button light">Add an event</button></form>
    <form method="post"><input type="hidden" name="action" value="post"><input type="hidden" name="family_id" value="${escapeHtml(family.id)}"><label>News<textarea name="body" required></textarea></label><button class="button light">Post</button></form>
    <form method="post"><input type="hidden" name="action" value="ballot"><input type="hidden" name="family_id" value="${escapeHtml(family.id)}"><label>Question<input name="question" required></label><label>Period<input name="period" value="2026-H2" required></label><button class="button light">Open a ballot</button></form>
  </section>`).join('') || '<p>No family yet.</p>'}
  <h2>Events and expenses</h2>
  ${data.events.map((event) => `<form method="post"><input type="hidden" name="action" value="rsvp"><input type="hidden" name="event_id" value="${escapeHtml(event.id)}"><p>${escapeHtml(event.title)} · ${escapeHtml(event.event_date)}</p><label>RSVP<select name="answer"><option value="yes">Yes</option><option value="no">No</option><option value="maybe">Maybe</option></select></label><button class="button light">Save RSVP</button></form>
    <form method="post"><input type="hidden" name="action" value="expense"><input type="hidden" name="event_id" value="${escapeHtml(event.id)}"><label>Expense<input name="title" required></label><label>Amount in cents<input name="amount_cents" required></label><button class="button light">Split equally among yes RSVPs</button></form>`).join('')}
  <ul>${data.expenses.map((row) => `<li>${escapeHtml(row.title)} ${money(row.amount_cents)} · share ${money(row.share_cents)} · remainder ${money(row.remainder_cents)} · paid ${row.executed}</li>`).join('')}</ul>
  <h2>Posts</h2>${data.posts.map((post) => `<article><p>${escapeHtml(post.body)}</p><form method="post"><input type="hidden" name="action" value="comment"><input type="hidden" name="post_id" value="${escapeHtml(post.id)}"><label>Comment<input name="body" required></label><button class="button light">Comment</button></form></article>`).join('')}
  <h2>Ballots</h2>${data.ballots.map((ballot) => `<form method="post"><input type="hidden" name="action" value="vote"><input type="hidden" name="ballot_id" value="${escapeHtml(ballot.id)}"><p>${escapeHtml(ballot.question)} · ${escapeHtml(ballot.period)}</p><label>Choice<input name="choice" required></label><button class="button light">Vote once</button></form>`).join('')}`;
}

export function commercePage(data) {
  const cards = data.products.map((product) => `<article class="card"><h2>${escapeHtml(product.title)}</h2><p>${escapeHtml(product.category)} · ${escapeHtml(product.saint)} · ${money(product.price_cents)}</p><p>Seller: ${escapeHtml(product.seller_label)} · ${escapeHtml(product.lead_time)}${product.customizable ? ' · custom options recorded with the seller' : ''}</p><p>Purchasable now: ${product.purchasable}</p><form method="post"><input type="hidden" name="action" value="add_cart"><input type="hidden" name="product_id" value="${escapeHtml(product.id)}"><label>Quantity<input name="quantity" value="1" inputmode="numeric"></label><button class="button">Add to cart</button></form></article>`);
  return `<form method="get"><label>Category<input name="category" value="${escapeHtml(data.category)}"></label><label>Saint or subject<input name="saint" value="${escapeHtml(data.saint)}"></label><label>Maximum cents<input name="max" value="${escapeHtml(data.max)}"></label><button class="button light">Filter</button></form>
  <div class="categories">${cards.join('')}</div>
  <h2>Cart</h2><ul>${data.cart.map((line) => `<li>${escapeHtml(line.title)} × ${line.quantity} · seller ${escapeHtml(line.seller_label)}</li>`).join('') || '<li>Empty.</li>'}</ul>
  <form method="post"><input type="hidden" name="action" value="checkout"><button class="button">Review as an unpaid order intent</button></form>
  <h2>Orders</h2><ul>${data.orders.map((order) => `<li>${escapeHtml(order.id)} · ${money(order.total_cents)} · ${escapeHtml(order.status)} · checkout ${order.checkout_activated} · shipment ${escapeHtml(order.shipment)}</li>`).join('')}</ul>
  <form method="post"><input type="hidden" name="action" value="support"><label>Topic<input name="topic" required></label><label>Message<textarea name="body" required></textarea></label><button class="button light">Save a support note</button></form>
  <p class="small">Support notes are not emailed. Order confirmation is this page.</p>`;
}

export function artisanPage(data) {
  return `<p>Employment, payroll, and disability-benefit effects are not determined here. Hours and amounts are local notes with status recorded_not_paid.</p>
  <form method="post"><input type="hidden" name="action" value="artisan_profile"><label>Abilities and supports<textarea name="abilities" required></textarea></label><label>Coach display label<input name="coach_label" required></label><button class="button">Save profile</button></form>
  <form method="post"><input type="hidden" name="action" value="assessment"><label>Assessment summary<textarea name="summary" required></textarea></label><button class="button light">Save assessment</button></form>
  <form method="post"><input type="hidden" name="action" value="assignment"><label>Assignment<input name="title" required></label><label>Steps<textarea name="steps" required></textarea></label><label>Progress percent<input name="progress" value="0" required></label><button class="button light">Save assignment</button></form>
  <ul>${data.assignments.map((row) => `<li>${escapeHtml(row.title)} · ${row.progress}% · ${escapeHtml(row.steps)}</li>`).join('')}</ul>
  <form method="post"><input type="hidden" name="action" value="hours"><label>Date<input name="work_date" required></label><label>Minutes<input name="minutes" required></label><button class="button light">Record hours</button></form>
  <p>Recorded unpaid amount: ${money(data.earnings)}</p>`;
}

export function makersPage(data) {
  return `<form method="post"><input type="hidden" name="action" value="open_shop"><label>Shop name<input name="shop_name" required></label><label>Slug<input name="slug" required></label><button class="button">Open a maker storefront</button></form>
  <ul>${data.shops.map((shop) => `<li><a href="/makers/${escapeHtml(shop.slug)}">${escapeHtml(shop.shop_name)}</a></li>`).join('')}</ul>
  <form method="post"><input type="hidden" name="action" value="wholesale"><label>Shop slug<input name="shop_slug" required></label><label>Institutional or wholesale note<textarea name="note" required></textarea></label><button class="button light">Request wholesale pricing</button></form>`;
}

export function makerStorePage(shop, products) {
  return `<p>${escapeHtml(shop.shop_name)} sells under its own name. Checkout on the shop page still creates an unpaid intent.</p>
  <ul>${products.map((product) => `<li>${escapeHtml(product.title)} · ${money(product.price_cents)} · seller ${escapeHtml(product.seller_label)}</li>`).join('')}</ul>
  <p><a href="/commerce">Browse and add these goods from the shop</a></p>`;
}

export function assistPage(data) {
  const names = [...new Set(data.categories.map((row) => row.name))];
  return `<p>Ten service groups. Choosing one saves a local assignment. Nobody is notified.</p>
  <ol>${names.map((name) => `<li>${escapeHtml(name)}</li>`).join('')}</ol>
  <form method="post"><input type="hidden" name="action" value="assist"><label>Service<select name="category_id">${data.categories.map((row) => `<option value="${escapeHtml(row.id)}">${escapeHtml(row.name)} · ${escapeHtml(row.subcategory)}</option>`).join('')}</select></label><label>Detail<textarea name="detail" required></textarea></label><label>Preferred time<input name="when_label"></label><label><input type="checkbox" name="for_other" value="yes"> For another person</label><button class="button">Submit</button></form>
  <ul>${data.requests.map((row) => `<li>${escapeHtml(row.name)} · ${escapeHtml(row.status)} · ${escapeHtml(row.assignee_label)} · contacted ${row.contacted}${row.when_label ? ' · ' + escapeHtml(row.when_label) : ''}</li>`).join('')}</ul>`;
}

export function vaultPage(data) {
  return `<form method="post"><input type="hidden" name="action" value="vault_project"><label>Project<input name="name" required></label><button class="button">Create a project</button></form>
  <form method="get"><label>Search<input name="q" value="${escapeHtml(data.query)}"></label><button class="button light">Search</button></form>
  ${data.projects.map((project) => `<section><h2>${escapeHtml(project.name)}</h2>
    <form method="post"><input type="hidden" name="action" value="vault_folder"><input type="hidden" name="project_id" value="${escapeHtml(project.id)}"><label>Folder<input name="name" required></label><button class="button light">Add folder</button></form>
    ${project.folders.map((folder) => `<h3>${escapeHtml(folder.name)}</h3>
      <form method="post"><input type="hidden" name="action" value="vault_document"><input type="hidden" name="folder_id" value="${escapeHtml(folder.id)}"><label>Title<input name="title" required></label><label>Text<textarea name="body" required></textarea></label><button class="button light">Save document</button></form>`).join('')}
  </section>`).join('') || '<p>No project yet.</p>'}
  <h2>Documents</h2><ul>${data.documents.map((doc) => `<li><a href="/vault/documents/${escapeHtml(doc.id)}">${escapeHtml(doc.title)}</a> · v${doc.version} · ${escapeHtml(doc.approval)} · archived ${doc.archived}</li>`).join('')}</ul>`;
}

export function documentPage(doc) {
  return `<p>Version ${doc.version} · ${escapeHtml(doc.approval)} · archived ${doc.archived}</p>
  <pre>${escapeHtml(doc.body)}</pre>
  <form method="post" action="/vault"><input type="hidden" name="action" value="vault_revise"><input type="hidden" name="document_id" value="${escapeHtml(doc.id)}"><label>Replacement text<textarea name="body" required>${escapeHtml(doc.body)}</textarea></label><button class="button">Save a new version</button></form>
  <form method="post" action="/vault"><input type="hidden" name="action" value="vault_approve"><input type="hidden" name="document_id" value="${escapeHtml(doc.id)}"><label>Decision<select name="approval"><option value="approved_local">Approve locally</option><option value="rejected_local">Reject locally</option></select></label><button class="button light">Record review</button></form>
  <form method="post" action="/vault"><input type="hidden" name="action" value="vault_archive"><input type="hidden" name="document_id" value="${escapeHtml(doc.id)}"><button class="button light">Archive</button></form>`;
}

export function toolsPage(parts) {
  return `<div class="categories">${parts.map((item) => `<a class="card" href="/tools/${escapeHtml(item.slug)}"><p class="number">${item.n}</p><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.summary)}</p></a>`).join('')}</div>`;
}

export function guidePage(query, matches) {
  const list = matches.map((item) => `<li><a href="/tools/${escapeHtml(item.slug)}">${item.n}. ${escapeHtml(item.title)}</a></li>`).join('') || '<li>No matching tool for this station.</li>';
  return `<p>This guide matches your words to tools on this site. It does not call a model and it does not speak for the Church.</p>
  <form method="get"><label>What do you need?<input name="q" value="${escapeHtml(query)}" required></label><button class="button">Find a tool</button></form>
  <ul>${list}</ul>`;
}

export function toolPage(spec, library, entries, allowed, funds) {
  const shelf = library.map((row) => `<article><h2>${escapeHtml(row.title)}</h2><p>${escapeHtml(row.body)}</p></article>`).join('');
  const form = allowed
    ? `<form method="post"><input type="hidden" name="action" value="part_submit"><input type="hidden" name="part" value="${spec.n}"><input type="hidden" name="slug" value="${escapeHtml(spec.slug)}"><label>Title<input name="title" required></label><label>Detail<textarea name="detail" required></textarea></label><button class="button">Save on this device</button></form>`
    : '<p>This tool is for another station.</p>';
  const fundList = funds.length ? `<h2>Fixture funds</h2><ul>${funds.map((row) => `<li>${escapeHtml(row.name)} · received ${row.received_cents}</li>`).join('')}</ul>` : '';
  const saved = entries.map((row) => `<li>${escapeHtml(row.title)} · ${escapeHtml(row.status)} · ${escapeHtml(row.shown)}</li>`).join('');
  return `<p>${escapeHtml(spec.summary)}</p>${shelf}${fundList}${form}${saved ? `<h2>Saved here</h2><ul>${saved}</ul>` : ''}`;
}

export function installPage() {
  return `<p>On iPhone, open this preview in Safari and use Share, then Add to Home Screen. On Android, use the browser menu and choose Install app or Add to Home screen.</p>
  <p>This is the website install path. No App Store or Play Store package is published from this preview.</p>
  <p><a href="/platform">Return to the platform home</a></p>`;
}
