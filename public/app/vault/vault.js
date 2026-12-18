import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

const folderForm = document.getElementById('folder-form');
const documentForm = document.getElementById('document-form');

function fillSelect(select, items, valueKey, labelKey, emptyLabel) {
  if (!select) return;
  select.replaceChildren();
  if (emptyLabel != null) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = emptyLabel;
    select.append(option);
  }
  for (const item of items) {
    const option = document.createElement('option');
    option.value = item[valueKey];
    option.textContent = item[labelKey];
    select.append(option);
  }
}

function bindProjects(items) {
  const projects = items || [];
  const visible = projects.length > 0;
  if (folderForm) folderForm.hidden = !visible;
  if (documentForm) documentForm.hidden = !visible;
  const archiveForm = document.getElementById('archive-form');
  if (archiveForm && !visible) archiveForm.hidden = true;
  const restoreForm = document.getElementById('restore-form');
  if (restoreForm && !visible) restoreForm.hidden = true;
  const backupForm = document.getElementById('backup-form');
  if (backupForm) backupForm.hidden = !visible;
  const searchForm = document.getElementById('search-form');
  if (searchForm) searchForm.hidden = !visible;
  const indexForm = document.getElementById('index-form');
  if (indexForm && !visible) indexForm.hidden = true;
  const ipForm = document.getElementById('ip-form');
  if (ipForm && !visible) ipForm.hidden = true;
  const verifyForm = document.getElementById('verify-form');
  if (verifyForm && !visible) verifyForm.hidden = true;
  const decideForm = document.getElementById('decide-form');
  if (decideForm && !visible) decideForm.hidden = true;
  fillSelect(folderForm?.elements.project_id, projects, 'project_id', 'display_name');
  fillSelect(documentForm?.elements.project_id, projects, 'project_id', 'display_name');
  fillSelect(backupForm?.elements.project_id, projects, 'project_id', 'display_name');
  fillSelect(searchForm?.elements.project_id, projects, 'project_id', 'display_name');
  const folders = projects.flatMap((project) => (project.folders || []).map((folder) => ({
    folder_id: folder.folder_id,
    display_name: `${project.display_name}: ${folder.display_name}`
  })));
  fillSelect(documentForm?.elements.folder_id, folders, 'folder_id', 'display_name', 'No folder');
}

async function openProject(projectId) {
  const panel = document.getElementById('project-result');
  paintSurface(panel, 'loading', 'Loading vault project metadata…');
  const detail = await authorizedJson(
    `/api/app/vault/project?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Vault project metadata could not be loaded.');
    return;
  }
  const folders = (detail.payload.folders || []).map((item) => item.display_name).filter(Boolean).join(', ') || 'no folders';
  const documents = (detail.payload.documents || []).map((item) => item.title).filter(Boolean).join(', ') || 'no documents';
  const kind = detail.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? `${detail.payload.display_name} is empty. No file is uploaded. Faith is never inferred.`
      : `${detail.payload.display_name} (${detail.payload.role}) · ${folders} · ${documents}. No file is uploaded.`
  );
}

async function openFolder(folderId) {
  const panel = document.getElementById('folder-result');
  paintSurface(panel, 'loading', 'Loading folder metadata…');
  const detail = await authorizedJson(
    `/api/app/vault/folder?folder_id=${encodeURIComponent(folderId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Folder metadata could not be loaded.');
    return;
  }
  const names = (detail.payload.documents || []).map((item) => item.title).filter(Boolean).join(', ');
  const kind = detail.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? `${detail.payload.display_name} is empty. No file is uploaded. Faith is never inferred.`
      : `${detail.payload.display_name} · ${detail.payload.project_name} · ${names}. No file is uploaded.`
  );
}

async function openDocument(documentId) {
  const panel = document.getElementById('document-result');
  paintSurface(panel, 'loading', 'Loading document metadata…');
  const detail = await authorizedJson(
    `/api/app/vault/document?document_id=${encodeURIComponent(documentId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Document metadata could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} · ${detail.payload.project_name} · ${detail.payload.folder_name || 'no folder'} · ${detail.payload.approval_state} v${detail.payload.current_version} · ${detail.payload.mime_type}. No file is uploaded.`
  );
  bindSubmit(detail.payload);
  bindArchive(detail.payload);
  bindApprove(detail.payload);
  bindIndex(detail.payload);
  bindIp(detail.payload);
  await openVersions(documentId);
}

async function bindSubmit(document) {
  const panel = document.getElementById('submit-result');
  if (!panel) return;
  panel.querySelector('[data-submit]')?.remove();
  if (document.approval_state !== 'DRAFT') {
    paintSurface(panel, 'ready', `${document.title} is ${document.approval_state}. No file is uploaded. Live storage is off.`);
    return;
  }
  paintSurface(panel, 'empty', `${document.title} is a draft. Submit sends metadata only. No file is uploaded.`);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button';
  button.dataset.submit = 'true';
  button.textContent = 'Submit draft for approval';
  button.addEventListener('click', async () => {
    button.disabled = true;
    paintSurface(panel, 'loading', 'Submitting draft metadata…');
    try {
      const {response, payload} = await authorizedJson('/api/app/vault/document/submit', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId('vault-submit'),
          document_id: document.document_id
        })
      });
      if (!requireSession(response, payload)) return;
      if (!response.ok) {
        paintSurface(panel, 'error', payload?.error || 'The draft could not be submitted.');
        return;
      }
      paintSurface(
        panel,
        'ready',
        `${payload.title} is ${payload.approval_state}. No file is uploaded. Live storage is off.`
      );
      await openDocument(payload.document_id);
      if (payload.version_id) await openVersion(payload.version_id);
    } finally {
      button.disabled = false;
    }
  });
  panel.append(button);
}

async function loadArchiveList() {
  const panel = document.getElementById('archive-list');
  paintSurface(panel, 'loading', 'Loading vault archives…');
  const listed = await authorizedJson('/api/app/vault/archives');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Vault archives could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => `${item.state}: ${item.reason}`).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No vault archives yet. No file is uploaded. Live storage is off.'
      : `${notes}. No file is uploaded. Live storage is off.`
  );
}

async function openArchive(archiveId) {
  const panel = document.getElementById('archive-result');
  paintSurface(panel, 'loading', 'Loading vault archive…');
  const detail = await authorizedJson(
    `/api/app/vault/archive?archive_id=${encodeURIComponent(archiveId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Vault archive could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.state}: ${detail.payload.reason}. No file is uploaded. Live storage is off.`
  );
  bindRestore(detail.payload);
}

function bindArchive(document) {
  const form = document.getElementById('archive-form');
  if (!form) return;
  form.hidden = !document?.document_id;
  const field = form.elements.namedItem('document_id');
  if (field) field.value = document.document_id;
}

function bindRestore(archive) {
  const form = document.getElementById('restore-form');
  if (!form) return;
  form.hidden = archive?.state !== 'ARCHIVED';
  const field = form.elements.namedItem('document_id');
  if (field && archive?.document_id) field.value = archive.document_id;
}

async function bindApprove(document) {
  const panel = document.getElementById('approval-result');
  if (!panel) return;
  panel.querySelector('[data-approve]')?.remove();
  if (document.approval_state !== 'DRAFT' && document.approval_state !== 'SUBMITTED') {
    paintSurface(panel, 'ready', `${document.title} is ${document.approval_state}. No file is uploaded. Live storage is off.`);
    return;
  }
  paintSurface(panel, 'empty', `${document.title} can open a sandbox approval run. No file is uploaded.`);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button';
  button.dataset.approve = 'true';
  button.textContent = 'Open approval run';
  button.addEventListener('click', async () => {
    button.disabled = true;
    paintSurface(panel, 'loading', 'Opening vault approval run…');
    try {
      const {response, payload} = await authorizedJson('/api/app/vault/approvals', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId('vault-approval'),
          document_id: document.document_id
        })
      });
      if (!requireSession(response, payload)) return;
      if (!response.ok) {
        paintSurface(panel, 'error', payload?.error || 'The approval run could not be opened.');
        return;
      }
      await loadApprovalList();
      if (payload.run_id) await openApproval(payload.run_id);
    } finally {
      button.disabled = false;
    }
  });
  panel.append(button);
}

async function loadApprovalList() {
  const panel = document.getElementById('approval-list');
  paintSurface(panel, 'loading', 'Loading vault approval runs…');
  const listed = await authorizedJson('/api/app/vault/approvals');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Vault approval runs could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => item.state).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No vault approval runs yet. No file is uploaded. Live storage is off.'
      : `${notes}. No file is uploaded. Live storage is off.`
  );
}

async function openApproval(runId) {
  const panel = document.getElementById('approval-result');
  paintSurface(panel, 'loading', 'Loading vault approval run…');
  const detail = await authorizedJson(
    `/api/app/vault/approval?run_id=${encodeURIComponent(runId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Vault approval run could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.state}. No file is uploaded. Live storage is off.`
  );
  bindDecide(detail.payload);
}

async function loadBackupList() {
  const panel = document.getElementById('backup-list');
  paintSurface(panel, 'loading', 'Loading vault backup manifests…');
  const listed = await authorizedJson('/api/app/vault/backups');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Vault backup manifests could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => `${item.verification_state}: ${item.manifest_ref}`).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No vault backup manifests yet. No file is uploaded. Live storage is off.'
      : `${notes}. No file is uploaded. Live storage is off.`
  );
}

async function openBackup(backupId) {
  const panel = document.getElementById('backup-result');
  paintSurface(panel, 'loading', 'Loading vault backup manifest…');
  const detail = await authorizedJson(
    `/api/app/vault/backup?backup_id=${encodeURIComponent(backupId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Vault backup manifest could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.verification_state}: ${detail.payload.manifest_ref} (${detail.payload.object_count}). No file is uploaded. Live storage is off.`
  );
  bindVerify(detail.payload);
}

function bindDecide(approval) {
  const form = document.getElementById('decide-form');
  if (!form) return;
  form.hidden = approval?.state !== 'OPEN';
  const field = form.elements.namedItem('run_id');
  if (field && approval?.run_id) field.value = approval.run_id;
}

function bindVerify(backup) {
  const form = document.getElementById('verify-form');
  if (!form) return;
  form.hidden = backup?.verification_state !== 'RECORDED';
  const field = form.elements.namedItem('backup_id');
  if (field && backup?.backup_id) field.value = backup.backup_id;
}

function bindIndex(document) {
  const form = document.getElementById('index-form');
  if (!form) return;
  form.hidden = !document?.document_id;
  const field = form.elements.namedItem('document_id');
  if (field) field.value = document.document_id;
}

function bindIp(document) {
  const form = document.getElementById('ip-form');
  if (!form) return;
  form.hidden = !document?.document_id;
  const field = form.elements.namedItem('document_id');
  if (field) field.value = document.document_id;
}

async function runSearch(projectId, query) {
  const panel = document.getElementById('search-result');
  paintSurface(panel, 'loading', 'Searching vault titles…');
  const listed = await authorizedJson(
    `/api/app/vault/search?project_id=${encodeURIComponent(projectId)}&q=${encodeURIComponent(query)}`
  );
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Vault search could not run.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => item.title_norm).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No vault search hits. No file is uploaded. Live storage is off.'
      : `${notes}. No file is uploaded. Live storage is off.`
  );
}

async function openSearchHit(searchId) {
  const panel = document.getElementById('search-result');
  paintSurface(panel, 'loading', 'Loading vault search hit…');
  const detail = await authorizedJson(
    `/api/app/vault/search/hit?search_id=${encodeURIComponent(searchId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Vault search hit could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title_norm}. No file is uploaded. Live storage is off.`
  );
}

async function loadIpList(projectId) {
  const panel = document.getElementById('ip-list');
  paintSurface(panel, 'loading', 'Loading vault IP records…');
  const listed = await authorizedJson(
    `/api/app/vault/ip?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Vault IP records could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => `${item.ip_type}: ${item.evidence_ref}`).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No vault IP records yet. No file is uploaded. Live storage is off.'
      : `${notes}. No file is uploaded. Live storage is off.`
  );
}

async function openIpRecord(recordId) {
  const panel = document.getElementById('ip-result');
  paintSurface(panel, 'loading', 'Loading vault IP record…');
  const detail = await authorizedJson(
    `/api/app/vault/ip/record?record_id=${encodeURIComponent(recordId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Vault IP record could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.ip_type}: ${detail.payload.evidence_ref}. No file is uploaded. Live storage is off.`
  );
}

async function loadFolderList(projectId) {
  const panel = document.getElementById('folder-list');
  paintSurface(panel, 'loading', 'Loading vault folders…');
  const listed = await authorizedJson(
    `/api/app/vault/folders?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Vault folders could not be loaded.');
    return;
  }
  const names = (listed.payload.items || []).map((item) => item.display_name).filter(Boolean).join(', ');
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? `${listed.payload.project_name} has no folders. No file is uploaded.`
      : `${listed.payload.project_name}: ${names}. No file is uploaded.`
  );
}

async function loadDocumentList(projectId) {
  const panel = document.getElementById('document-list');
  paintSurface(panel, 'loading', 'Loading vault documents…');
  const listed = await authorizedJson(
    `/api/app/vault/documents?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Vault documents could not be loaded.');
    return;
  }
  const names = (listed.payload.items || []).map((item) => item.title).filter(Boolean).join(', ');
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? `${listed.payload.project_name} has no documents. No file is uploaded.`
      : `${listed.payload.project_name}: ${names}. No file is uploaded.`
  );
}

async function openVersion(versionId) {
  const panel = document.getElementById('version-result');
  paintSurface(panel, 'loading', 'Loading version metadata…');
  const detail = await authorizedJson(
    `/api/app/vault/document/version?version_id=${encodeURIComponent(versionId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Version metadata could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} v${detail.payload.version_number} ${detail.payload.approval_state} · ${detail.payload.mime_type}. No file is uploaded.`
  );
}

async function openVersions(documentId) {
  const panel = document.getElementById('version-result');
  paintSurface(panel, 'loading', 'Loading version metadata…');
  const detail = await authorizedJson(
    `/api/app/vault/document/versions?document_id=${encodeURIComponent(documentId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Version metadata could not be loaded.');
    return;
  }
  const versions = (detail.payload.versions || [])
    .map((item) => `v${item.version_number} ${item.approval_state}`)
    .join(', ');
  const kind = detail.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? `${detail.payload.title} has no version metadata. No file is uploaded.`
      : `${detail.payload.title}: ${versions}. No file is uploaded.`
  );
  for (const button of panel.querySelectorAll('[data-version-open]')) button.remove();
  for (const item of detail.payload.versions || []) {
    if (!item.version_id || !panel) continue;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.dataset.versionOpen = item.version_id;
    open.textContent = `Open v${item.version_number}`;
    open.addEventListener('click', () => openVersion(item.version_id));
    panel.append(open);
  }
}

async function loadVault() {
  renderJourneyState('loading', 'Loading private vault objects…');
  const {response, payload} = await authorizedJson('/api/app/vault');
  if (!requireSession(response, payload)) return;
  if (response.status === 403) {
    bindProjects([]);
    renderJourneyState('error', payload?.error || 'Vault permission required.');
    return;
  }
  if (!response.ok) {
    bindProjects([]);
    renderJourneyState('error', payload?.error || 'Private vault objects could not be loaded.');
    return;
  }
  bindProjects(payload.items || []);
  if (payload.state === 'empty') {
    renderJourneyState('empty', 'No private vault objects yet.', (node) => {
      const heading = document.createElement('h2');
      heading.textContent = 'Vault is empty';
      const copy = document.createElement('p');
      copy.textContent = 'Faith is never inferred from vault membership.';
      node.append(heading, copy);
    });
    return;
  }
  renderJourneyState('ready', 'Private vault objects loaded.', (node) => {
    const heading = document.createElement('h2');
    heading.textContent = 'Your vault projects';
    const list = document.createElement('ul');
    for (const item of payload.items || []) {
      const row = document.createElement('li');
      const folders = (item.folders || []).map((folder) => folder.display_name).join(', ') || 'no folders';
      const documents = (item.documents || []).map((document) => `${document.title} (${document.approval_state || 'DRAFT'} v${document.current_version})`).join(', ') || 'no documents';
      const copy = document.createElement('p');
      copy.textContent = `${item.display_name} (${item.role}) · ${folders} · ${documents}`;
      const openProjectButton = document.createElement('button');
      openProjectButton.type = 'button';
      openProjectButton.className = 'button light';
      openProjectButton.textContent = `Open ${item.display_name}`;
      openProjectButton.addEventListener('click', () => openProject(item.project_id));
      row.append(copy, openProjectButton);
      for (const folder of item.folders || []) {
        const openFolderButton = document.createElement('button');
        openFolderButton.type = 'button';
        openFolderButton.className = 'button light';
        openFolderButton.textContent = `Open ${folder.display_name}`;
        openFolderButton.addEventListener('click', () => openFolder(folder.folder_id));
        row.append(openFolderButton);
      }
      for (const doc of item.documents || []) {
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'button light';
        open.textContent = `Open ${doc.title}`;
        open.addEventListener('click', () => openDocument(doc.document_id));
        row.append(open);
      }
      list.append(row);
    }
    node.append(heading, list);
  });
  const firstProject = payload.items?.[0]?.project_id;
  if (firstProject) {
    await loadFolderList(firstProject);
    await loadDocumentList(firstProject);
    await loadIpList(firstProject);
  }
  await loadArchiveList();
  await loadApprovalList();
  await loadBackupList();
  const params = new URLSearchParams(location.search);
  if (params.get('project_id')) {
    await openProject(params.get('project_id'));
    await loadFolderList(params.get('project_id'));
    await loadDocumentList(params.get('project_id'));
    await loadIpList(params.get('project_id'));
    if (params.get('q')) await runSearch(params.get('project_id'), params.get('q'));
  }
  if (params.get('folder_id')) await openFolder(params.get('folder_id'));
  if (params.get('document_id')) await openDocument(params.get('document_id'));
  if (params.get('version_id')) await openVersion(params.get('version_id'));
  if (params.get('archive_id')) await openArchive(params.get('archive_id'));
  if (params.get('run_id')) await openApproval(params.get('run_id'));
  if (params.get('backup_id')) await openBackup(params.get('backup_id'));
  if (params.get('search_id')) await openSearchHit(params.get('search_id'));
  if (params.get('record_id')) await openIpRecord(params.get('record_id'));
}

document.getElementById('vault-version-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('vault-version-open-status');
  button.disabled = true;
  try {
    const versionStatus = form.elements.status.value;
    const query = versionStatus ? `?status=${encodeURIComponent(versionStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/vault/versions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored vault versions listed. The storage key stays hidden.'
        : (payload?.error || 'Stored vault versions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-document-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vault-document-open-status');
  button.disabled = true;
  try {
    const documentStatus = form.elements.status.value;
    const query = documentStatus ? `?status=${encodeURIComponent(documentStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/vault/documents/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored vault documents listed. The title and storage key stay hidden.'
        : (payload?.error || 'Stored vault documents could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('document-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/documents/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('document-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault document command read. The document, version, project, folder, and title stay hidden. No file was uploaded. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault document command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('submit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/document/submit?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('submit-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault submit command read. The document, version, and project stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault submit command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-approval-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vault-approval-open-status');
  button.disabled = true;
  try {
    const runStatus = form.elements.status.value;
    const query = runStatus ? `?status=${encodeURIComponent(runStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/vault/approvals/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored approval runs listed. The document title stays hidden.'
        : (payload?.error || 'Stored approval runs could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('approval-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/approvals/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('approval-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault approval command read. The run, project, document, version, and reviewer stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault approval command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

documentForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = documentForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/documents', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-document'),
        project_id: documentForm.elements.project_id.value,
        folder_id: documentForm.elements.folder_id.value || undefined,
        title: documentForm.elements.title.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('document-result'), 'error', payload?.error || 'The document metadata could not be saved.');
      return;
    }
    documentForm.elements.title.value = '';
    await loadVault();
    if (payload.document_id) await openDocument(payload.document_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-archive-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vault-archive-open-status');
  button.disabled = true;
  try {
    const archiveStatus = form.elements.status.value;
    const query = archiveStatus ? `?status=${encodeURIComponent(archiveStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/vault/archives/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored vault archives listed. The reason stays hidden.'
        : (payload?.error || 'Stored vault archives could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/document/archive?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault archive command read. The archive, project, document, version, reason, and authority stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault archive command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/document/archive', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-archive'),
        document_id: form.elements.namedItem('document_id').value,
        reason: form.elements.namedItem('reason').value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('archive-result'), 'error', payload?.error || 'The archive could not be saved.');
      return;
    }
    await loadVault();
    if (payload.archive_id) await openArchive(payload.archive_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('restore-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/document/restore?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault restore command read. The archive, project, document, version, reason, and authority stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault restore command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('restore-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/document/restore', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-restore'),
        document_id: form.elements.namedItem('document_id').value,
        reason: form.elements.namedItem('reason').value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('archive-result'), 'error', payload?.error || 'The restore could not be saved.');
      return;
    }
    await loadVault();
    if (payload.archive_id) await openArchive(payload.archive_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-backup-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vault-backup-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/backups/open?verification_state=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['RECORDED', 'VERIFIED', 'FAILED'].includes(item?.verification_state) && item?.verification_state === 'RECORDED' && Number.isInteger(item?.object_count) && item.object_count >= 0 && item?.live_storage === false && item?.file_uploaded === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible backups keep the manifest hidden.'
        : (payload?.error || 'Visible backups could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-backup-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/backups/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('backup-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored backup read. The backup, project, manifest, and object count stay hidden. No file is uploaded. Live storage stays off.'
        : (payload?.error || 'The stored backup could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('backup-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/backups/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('backup-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault backup command read. The backup, project, manifest, object count, content hash, and actor stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault backup command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('backup-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/backups', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-backup'),
        project_id: form.elements.namedItem('project_id').value,
        manifest_ref: form.elements.namedItem('manifest_ref').value,
        object_count: Number(form.elements.namedItem('object_count').value)
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('backup-result'), 'error', payload?.error || 'The backup manifest could not be saved.');
      return;
    }
    await loadBackupList();
    if (payload.backup_id) await openBackup(payload.backup_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('verify-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/backups/verify?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('backup-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault backup check read. The backup, project, manifest, object count, content hash, and actor stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault backup check could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('verify-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/backups/verify', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-verify'),
        backup_id: form.elements.namedItem('backup_id').value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('backup-result'), 'error', payload?.error || 'The backup could not be verified.');
      return;
    }
    await loadBackupList();
    if (payload.backup_id) await openBackup(payload.backup_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decision-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/approvals/decide?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('approval-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault decision command read. The run, decision, project, document, version, reason, and decider stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault decision command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decide-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/approvals/decide', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-decide'),
        run_id: form.elements.namedItem('run_id').value,
        decision: form.elements.namedItem('decision').value,
        reason: form.elements.namedItem('reason').value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('approval-result'), 'error', payload?.error || 'The approval decision could not be saved.');
      return;
    }
    await loadApprovalList();
    if (payload.run_id) await openApproval(payload.run_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('search-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    await runSearch(form.elements.namedItem('project_id').value, form.elements.namedItem('q').value);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('index-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/search/index?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('search-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault search index read. The search, project, document, version, title, index reference, content hash, and actor stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault search index could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('index-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/search/index', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-index'),
        document_id: form.elements.namedItem('document_id').value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('search-result'), 'error', payload?.error || 'The title could not be indexed.');
      return;
    }
    if (payload.search_id) await openSearchHit(payload.search_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-ip-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vault-ip-open-status');
  button.disabled = true;
  try {
    const projectId = form.elements.project_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/ip/records/open?project_id=${encodeURIComponent(projectId)}&ip_type=TECHNICAL_DOC`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RESTRICTED' && Object.keys(item).length === 1);
    if (status) {
      status.textContent = response.ok && safe && payload.file_uploaded === false && payload.live_storage === false && payload.payment_executed === false
        ? 'Restricted IP records stay off the public list.'
        : (payload?.error || 'Open IP records could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-ip-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/ip/records/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ip-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored IP record read. The record, project, document, version, type, custodian, jurisdiction, and evidence stay hidden. No file is uploaded. Live storage stays off.'
        : (payload?.error || 'The stored IP record could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ip-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/ip/records?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ip-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault IP command read. The record, project, document, version, type, custodian, jurisdiction, evidence, and content hash stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault IP command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ip-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/ip/records', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-ip'),
        document_id: form.elements.namedItem('document_id').value,
        ip_type: form.elements.namedItem('ip_type').value,
        evidence_ref: form.elements.namedItem('evidence_ref').value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('ip-result'), 'error', payload?.error || 'The IP metadata could not be saved.');
      return;
    }
    if (payload.project_id) await loadIpList(payload.project_id);
    if (payload.record_id) await openIpRecord(payload.record_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-folder-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vault-folder-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/folders/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['ACTIVE', 'ARCHIVED'].includes(item?.status) && item?.status === 'ACTIVE' && item?.live_storage === false && item?.file_uploaded === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible folders keep the name hidden.'
        : (payload?.error || 'Visible folders could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-folder-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/folders/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('folder-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored folder read. The folder, project, and folder name stay hidden. No file is uploaded.'
        : (payload?.error || 'The stored folder could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vault-membership-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vault-membership-open-status');
  button.disabled = true;
  try {
    const membershipStatus = form.elements.status.value;
    const query = membershipStatus ? `?status=${encodeURIComponent(membershipStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/vault/memberships/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored vault memberships listed. The member and project stay hidden.'
        : (payload?.error || 'Stored vault memberships could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('folder-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vault/folders/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('folder-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vault folder command read. The folder, project, and folder name stay hidden. No file was uploaded. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The vault folder command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

folderForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = folderForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vault/folders', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vault-folder'),
        project_id: folderForm.elements.project_id.value,
        display_name: folderForm.elements.display_name.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('folder-result'), 'error', payload?.error || 'The folder could not be saved.');
      return;
    }
    folderForm.elements.display_name.value = '';
    await loadVault();
    if (payload.folder_id) await openFolder(payload.folder_id);
  } finally {
    button.disabled = false;
  }
});

loadVault();
