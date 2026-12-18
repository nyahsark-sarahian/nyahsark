import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showSite(siteId) {
  const panel = document.getElementById('site-result');
  paintSurface(panel, 'loading', 'Loading site…');
  const {response, payload} = await authorizedJson(
    `/api/app/heritage-preservation/site?site_id=${encodeURIComponent(siteId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That site could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Restricted locations do not leak.`);
}

async function showArtifact(artifactId) {
  const panel = document.getElementById('artifact-result');
  paintSurface(panel, 'loading', 'Loading artifact…');
  const {response, payload} = await authorizedJson(
    `/api/app/heritage-preservation/artifact?artifact_id=${encodeURIComponent(artifactId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That artifact could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. No file is uploaded.`);
}

async function showNeed(needId) {
  const panel = document.getElementById('need-result');
  paintSurface(panel, 'loading', 'Loading need…');
  const {response, payload} = await authorizedJson(
    `/api/app/heritage-preservation/need?need_id=${encodeURIComponent(needId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That need could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Models cannot determine treatment or safety.`);
}

async function showTransition(transitionId) {
  const panel = document.getElementById('transition-result');
  paintSurface(panel, 'loading', 'Loading transition…');
  const {response, payload} = await authorizedJson(
    `/api/app/heritage-preservation/transition?transition_id=${encodeURIComponent(transitionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That transition could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.to_status}. Models cannot determine treatment or safety.`);
}

async function showInventory(runId) {
  const panel = document.getElementById('inventory-result');
  paintSurface(panel, 'loading', 'Loading inventory…');
  const {response, payload} = await authorizedJson(
    `/api/app/heritage-preservation/inventory?run_id=${encodeURIComponent(runId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That inventory could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.run_label}. Snapshots are never rewritten.`);
}

async function showEntry(entryId) {
  const panel = document.getElementById('entry-result');
  paintSurface(panel, 'loading', 'Loading entry…');
  const {response, payload} = await authorizedJson(
    `/api/app/heritage-preservation/entry?entry_id=${encodeURIComponent(entryId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That entry could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.custody_state}. Snapshots are never rewritten.`);
}

function setOwnerForms(canRegister) {
  for (const id of ['site-form', 'artifact-form', 'transition-form', 'inventory-form', 'entry-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canRegister;
  }
}

function setReportForm(canReport) {
  const form = document.getElementById('need-form');
  if (form) form.hidden = !canReport;
}

async function loadSites() {
  const panel = document.getElementById('site-list');
  paintSurface(panel, 'loading', 'Loading sites…');
  const listed = await authorizedJson('/api/app/heritage-preservation/sites');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Sites could not be loaded.');
    return;
  }
  setOwnerForms(Boolean(listed.payload.can_register));
  setReportForm(Boolean(listed.payload.can_report));
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No verified heritage sites are listed. Restricted locations do not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Restricted locations do not leak.');
  if (items[0]?.site_id) await showSite(items[0].site_id);
}

async function loadArtifacts() {
  const panel = document.getElementById('artifact-list');
  paintSurface(panel, 'loading', 'Loading artifacts…');
  const listed = await authorizedJson('/api/app/heritage-preservation/artifacts');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Artifacts could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No verified artifacts are listed. Restricted locations do not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. No file is uploaded.');
  if (items[0]?.artifact_id) await showArtifact(items[0].artifact_id);
}

async function loadNeeds() {
  const panel = document.getElementById('need-list');
  paintSurface(panel, 'loading', 'Loading needs…');
  const listed = await authorizedJson('/api/app/heritage-preservation/needs');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Needs could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No preservation needs are listed. Models cannot determine treatment or safety.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Models cannot determine treatment or safety.');
  if (items[0]?.need_id) await showNeed(items[0].need_id);
}

async function loadInventories() {
  const panel = document.getElementById('inventory-list');
  paintSurface(panel, 'loading', 'Loading inventories…');
  const listed = await authorizedJson('/api/app/heritage-preservation/inventories');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Inventories could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No inventory snapshots are listed. Snapshots are never rewritten.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.run_label).join('; ') + '. Snapshots are never rewritten.');
  if (items[0]?.run_id) await showInventory(items[0].run_id);
}

async function loadEntries() {
  const panel = document.getElementById('entry-list');
  paintSurface(panel, 'loading', 'Loading entries…');
  const listed = await authorizedJson('/api/app/heritage-preservation/entries');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Entries could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No inventory entries are listed. Snapshots are never rewritten.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.custody_state).join('; ') + '. Snapshots are never rewritten.');
  if (items[0]?.entry_id) await showEntry(items[0].entry_id);
}

async function loadHeritagePreservation() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading heritage preservation…',
    empty: 'Sign in to document Catholic heritage. Restricted locations do not leak.',
    error: home.payload?.error || 'Heritage preservation could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadSites();
  await loadArtifacts();
  await loadNeeds();
  await loadInventories();
  await loadEntries();
}

document.getElementById('heritage-site-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('heritage-site-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/sites/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.location_class === 'RESTRICTED' && item?.restricted_location_exposed === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible heritage sites keep the title hidden.'
        : (payload?.error || 'Visible heritage sites could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-site-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/sites/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('site-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored heritage site read. The slug, title, site type, provenance, and restricted location stay hidden. The location stays restricted.'
        : (payload?.error || 'The stored heritage site could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('site-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const siteRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/sites/command?request_id=${encodeURIComponent(siteRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('site-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Site command read. The site, slug, title, provenance, and restricted location stay hidden. A later artifact does not change this command.'
        : (payload?.error || 'The site command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('site-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('site-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering site…');
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/sites', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('her-sit'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        site_type: form.elements.site_type.value,
        provenance_summary: form.elements.provenance_summary.value,
        location_class: form.elements.location_class.value,
        public_location_summary: form.elements.public_location_summary.value,
        status: form.elements.status.value,
        verified: form.elements.verified.value === 'true'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The site could not be registered.');
      return;
    }
    await loadSites();
    if (payload.site_id) await showSite(payload.site_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-artifact-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('heritage-artifact-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/artifacts/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.restricted_location_exposed === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible heritage artifacts keep the title hidden.'
        : (payload?.error || 'Visible heritage artifacts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-artifact-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/artifacts/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('artifact-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored heritage artifact read. The slug, title, and custody summary stay hidden.'
        : (payload?.error || 'The stored heritage artifact could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artifact-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const artifactRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/artifacts/command?request_id=${encodeURIComponent(artifactRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('artifact-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Artifact command read. The artifact, site, slug, title, and custody summary stay hidden. The site command stays a site.'
        : (payload?.error || 'The artifact command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artifact-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('artifact-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering artifact…');
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/artifacts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('her-art'),
        site_id: form.elements.site_id.value,
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        custody_summary: form.elements.custody_summary.value,
        status: form.elements.status.value,
        verified: form.elements.verified.value === 'true'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The artifact could not be registered.');
      return;
    }
    await loadArtifacts();
    if (payload.artifact_id) await showArtifact(payload.artifact_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-need-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('heritage-need-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/needs/open?status=REPORTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'REPORTED' && item?.treatment_by_model === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible preservation needs keep the summary hidden.'
        : (payload?.error || 'Visible preservation needs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-need-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/needs/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('need-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored preservation need read. The summary and the reporter stay hidden. No model treatment is recorded.'
        : (payload?.error || 'The stored preservation need could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('need-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const needRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/needs/command?request_id=${encodeURIComponent(needRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('need-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Need command read. The need, site, artifact, reporter, and summary stay hidden. The artifact command stays verified.'
        : (payload?.error || 'The need command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('need-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('need-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Reporting need…');
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/needs', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('her-need'),
        site_id: form.elements.site_id.value,
        artifact_id: form.elements.artifact_id.value || undefined,
        need_summary: form.elements.need_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The need could not be reported.');
      return;
    }
    await loadNeeds();
    if (payload.need_id) await showNeed(payload.need_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-transition-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('heritage-transition-open-status');
  button.disabled = true;
  try {
    const transitionStatus = form.elements.status.value;
    const query = transitionStatus ? `?status=${encodeURIComponent(transitionStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/transitions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored need transitions listed. The rationale stays hidden.'
        : (payload?.error || 'Stored need transitions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('transition-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const transitionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/transition/command?request_id=${encodeURIComponent(transitionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('transition-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Transition command read. The transition, need, actor, and rationale stay hidden. The reported need command stays reported.'
        : (payload?.error || 'The transition command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('transition-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('transition-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording transition…');
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/transition', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('her-trn'),
        need_id: form.elements.need_id.value,
        to_status: form.elements.to_status.value,
        rationale: form.elements.rationale.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The transition could not be recorded.');
      return;
    }
    await loadNeeds();
    if (payload.transition_id) await showTransition(payload.transition_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-inventory-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('heritage-inventory-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/inventories/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.rewritten === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible inventories keep the run label hidden.'
        : (payload?.error || 'Visible inventories could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-inventory-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/inventories/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inventory-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored inventory read. The run label stays hidden. The run is not rewritten.'
        : (payload?.error || 'The stored inventory could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inventory-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const inventoryRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/inventories/command?request_id=${encodeURIComponent(inventoryRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inventory-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Inventory command read. The run, site, and label stay hidden. The triaged transition command stays triaged.'
        : (payload?.error || 'The inventory command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inventory-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('inventory-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Opening inventory…');
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/inventories', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('her-inv'),
        site_id: form.elements.site_id.value,
        run_label: form.elements.run_label.value,
        snapshot_at: Number(form.elements.snapshot_at.value)
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The inventory could not be opened.');
      return;
    }
    await loadInventories();
    if (payload.run_id) await showInventory(payload.run_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-entry-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('heritage-entry-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/entries/open?custody_state=PRESENT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.custody_state === 'PRESENT' && item?.rewritten === false && item?.restricted_location_exposed === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible inventory entries keep the note hidden.'
        : (payload?.error || 'Visible inventory entries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('heritage-entry-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/entries/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('entry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored inventory entry read. The note stays hidden. Custody stays present.'
        : (payload?.error || 'The stored inventory entry could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('entry-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const entryRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/heritage-preservation/entries/command?request_id=${encodeURIComponent(entryRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('entry-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Entry command read. The entry, run, artifact, and note stay hidden. The open inventory command stays open.'
        : (payload?.error || 'The entry command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('entry-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('entry-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Adding entry…');
  try {
    const {response, payload} = await authorizedJson('/api/app/heritage-preservation/entries', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('her-ent'),
        run_id: form.elements.run_id.value,
        artifact_id: form.elements.artifact_id.value,
        custody_state: form.elements.custody_state.value,
        note_summary: form.elements.note_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The entry could not be added.');
      return;
    }
    await loadEntries();
    if (payload.entry_id) await showEntry(payload.entry_id);
  } finally {
    button.disabled = false;
  }
});

loadHeritagePreservation();
