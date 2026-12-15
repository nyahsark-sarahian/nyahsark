import {
  PAGE_SIZE, MAX_PHOTOS, MAX_UPLOAD_BYTES, SUPPORTED_IMAGE_TYPES,
  el, replace, announce, money, parsePriceCents, formatPriceInput,
  parseEighths, formatEighths, stepEighths, parseWhole, api, sendJSON,
  uuid, safeAdminMedia, statusLabel, uploadMimeType,
  applyStoreOrderMoves, createStoreOrderSaveReview, deterministicStoreOrderReviewFixture,
  mergeStoreOrderManifestPages, normalizeStoreOrderManifestPage, storeOrderResultDisposition,
  createLocalReviewIntent, deterministicOrderReviewFixtures, localIntentKindForException, normalizeOrderReview,
} from './common.js';
import {getAuth, privateImage, privateUpload} from './session.js';
import {
  activateStorefrontTabKey,
  artworkCanCreateMembershipDraft,
  createMembershipAuthoringAttemptManager, createMembershipAuthoringBody,
  createMembershipSeoAttemptManager, createMembershipSeoBody,
  createMembershipLifecycleAttemptManager, createMembershipLifecycleBody,
  createPreviewRequestGuard, createPublicationAttemptManager,
  createStorefrontMembershipOrderBody, createStorefrontMembershipOrderingAttemptManager,
  membershipLifecycleActionDefinition, membershipLifecycleConsequence, membershipLifecyclePath,
  membershipLifecycleResultDisposition, validateMembershipLifecycleFields,
  membershipAuthoringMediaOptions, membershipAuthoringPath, membershipAuthoringResultDisposition,
  membershipSeoPath, membershipSeoResultDisposition,
  moveStorefrontMembershipOrder, storefrontMembershipOrderingResultDisposition,
  storefrontMembershipOrderPaths, validateStorefrontMembershipOrderPage,
  createPublicationCommandBody, publicationActionDefinition, publicationCommandPath, publicationFieldRules,
  publicationResultDisposition, renderStorefrontPreview, resolveStorefrontPreview, safePreviewContentAttributes,
  validateMembershipAuthoringDraft, validateMembershipSeoFields, validatePublicationFields, validateStorefrontMembershipOrderingFields,
} from './storefront-preview.js';
const $ = selector => document.querySelector(selector);
const COPILOT_REQUEST_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const copilotRequestMemory = new Map();
const TRI_STATE_OPTIONS = [['unknown', 'Not yet confirmed'], ['no', 'No'], ['yes', 'Yes']];
const PRODUCTION_METHOD_OPTIONS = [
  ['unknown', 'Not yet specified'],
  ['heat_press', 'Heat press'],
  ['sublimation', 'Sublimation'],
  ['other', 'Other'],
];
const OBJECT_KIND_OPTIONS = [
  ['unknown', 'Not yet confirmed'],
  ['ordinary_devotional', 'Ordinary devotional artwork or object'],
  ['sacramental', 'Sacramental'],
  ['sacred_object', 'Blessed or dedicated sacred object'],
  ['relic', 'Relic or purported relic'],
  ['other', 'Other / needs review'],
];
const state = {
  page: 1,
  totalPages: 1,
  total: 0,
  query: '',
  filter: 'all',
  cards: [],
  cache: new Map(),
  counts: {},
  categories: [],
  orderVersion: 0,
  stagedMoves: new Map(),
  settings: null,
  settingsVersion: 0,
  packingProfiles: [],
  ordersPage: 1,
  ordersTotalPages: 1,
  busy: false,
};

let activeOrderReview = null;
let orderReviewInvoker = null;
const localOrderReviewIntents = new Map();
let storeOrderReview = null;
let storeOrderReviewInvoker = null;
let storeOrderReviewLoading = false;

function clone(value) { return structuredClone(value); }
function cardKey(card) { return card.id || card.clientId; }
function viewKey(page = state.page) { return `${state.query}\u0000${state.filter}\u0000${page}`; }
function hasDirtyCards() { return [...state.cache.values(), state.cards].flat().some(card => card.dirty); }
function currentDirtyCards() { return state.cards.filter(card => card.dirty); }

function emptyCompliance() {
  return {
    object_kind: 'unknown',
    blessed_or_dedicated: 'unknown',
    purported_relic: 'unknown',
    relic_class_claim: null,
    contains_human_material: 'unknown',
    provenance_known: 'unknown',
    ecclesiastical_owner: 'unknown',
    authenticity_document: 'unknown',
    spiritual_benefit_priced: 'unknown',
    seller_attested: false,
  };
}

function normalizeCompliance(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const normalized = {...emptyCompliance()};
  const objectKinds = new Set(OBJECT_KIND_OPTIONS.map(([item]) => item));
  if (objectKinds.has(source.object_kind)) normalized.object_kind = source.object_kind;
  const triStates = new Set(TRI_STATE_OPTIONS.map(([item]) => item));
  for (const field of [
    'blessed_or_dedicated', 'purported_relic', 'contains_human_material', 'provenance_known',
    'ecclesiastical_owner', 'authenticity_document', 'spiritual_benefit_priced',
  ]) if (triStates.has(source[field])) normalized[field] = source[field];
  normalized.relic_class_claim = typeof source.relic_class_claim === 'string' && source.relic_class_claim.trim()
    ? source.relic_class_claim.trim().slice(0, 160)
    : null;
  normalized.seller_attested = source.seller_attested === true;
  return normalized;
}

function emptyDraft() {
  return {
    title: '', description: '', category: null, base_price_cents: null,
    width_eighths: null, height_eighths: null, offered_for_sale: false,
    made_to_order: 'unknown', production_method: 'unknown',
    requested_store_position: null,
    inventory: {quantity_changed: false, intended_available_quantity: null, captured_version: 0},
    photos: [], configurations: [], compliance: emptyCompliance(),
  };
}

function normalizePhoto(photo, index) {
  return {
    asset_id: photo.asset_id || photo.id,
    alt: photo.alt ?? photo.alt_text ?? '',
    position: Number.isSafeInteger(photo.position) ? photo.position : index,
    is_main: photo.is_main === true || photo.main === true || (index === 0 && photo.is_main !== false),
    preview_url: photo.preview_url || photo.admin_url || (photo.asset_id || photo.id ? `/api/admin/media/${photo.asset_id || photo.id}/display` : null),
    legacy_path: photo.legacy_path || photo.path || null,
  };
}

function normalizeConfiguration(configuration) {
  return {
    id: configuration.id || uuid(),
    label: configuration.label || '',
    enabled: configuration.enabled === true,
    price_add_on_cents: Number.isSafeInteger(configuration.price_add_on_cents) ? configuration.price_add_on_cents : null,
    packing_profile_id: configuration.packing_profile_id || null,
    _price: formatPriceInput(configuration.price_add_on_cents),
  };
}

function normalizeCard(raw = {}) {
  const source = raw.working_revision?.snapshot || raw.working?.snapshot || raw.draft || raw.snapshot || raw.working_revision || raw.working || raw;
  const draft = {...emptyDraft(), ...clone(source)};
  draft.made_to_order = new Set(TRI_STATE_OPTIONS.map(([value]) => value)).has(source.made_to_order) ? source.made_to_order : 'unknown';
  draft.production_method = new Set(PRODUCTION_METHOD_OPTIONS.map(([value]) => value)).has(source.production_method) ? source.production_method : 'unknown';
  draft.inventory = {...emptyDraft().inventory, ...(source.inventory || {})};
  draft.compliance = normalizeCompliance(source.compliance);
  draft.photos = (source.photos || []).map(normalizePhoto).sort((a, b) => a.position - b.position).map((photo, index) => ({...photo, position: index}));
  draft.configurations = (source.configurations || []).map(normalizeConfiguration);
  const available = raw.inventory?.available_quantity ?? raw.inventory?.available ?? raw.available_quantity ?? null;
  const inventoryVersion = raw.inventory?.version ?? raw.inventory_version ?? draft.inventory.captured_version ?? 0;
  draft.inventory.captured_version = inventoryVersion;
  const intended = draft.inventory.quantity_changed ? draft.inventory.intended_available_quantity : available;
  return {
    id: raw.id || raw.artwork_id || null,
    clientId: raw.client_id || (!raw.id && !raw.artwork_id ? uuid() : null),
    stableId: raw.stable_id || raw.id || 'Unsaved artwork',
    state: raw.state || 'draft',
    version: raw.version ?? raw.head_version ?? raw.working_version ?? 0,
    storePosition: raw.store_position ?? raw.position ?? null,
    inventoryAvailable: available,
    inventoryVersion,
    draft,
    dirty: raw.__new === true,
    saveState: raw.__new ? 'unsaved' : 'saved',
    fieldErrors: {},
    validation: raw.validation || {},
    copilot: {
      assessment: raw.compliance_assessment || raw.assistance?.assessment || null,
      suggestion: raw.ai_suggestion || raw.assistance?.suggestion || null,
      priceGuidance: null,
      priceFloor: Number.isSafeInteger(raw.pricing_preference?.seller_floor_cents)
        ? formatPriceInput(raw.pricing_preference.seller_floor_cents)
        : '',
      requestIds: {copy: null, compliance: null},
      message: '',
      busy: false,
      reviewNote: '',
      escalationStage: 'seller_clarification',
      escalationOutcome: 'requested',
      escalationReviewerRole: '',
      escalationNote: '',
      escalations: Array.isArray(raw.review_escalations)
        ? clone(raw.review_escalations)
        : Array.isArray(raw.compliance_assessment?.escalations)
          ? clone(raw.compliance_assessment.escalations)
          : [],
    },
    _raw: {
      price: formatPriceInput(draft.base_price_cents),
      width: formatEighths(draft.width_eighths).replace(/ in$/, ''),
      height: formatEighths(draft.height_eighths).replace(/ in$/, ''),
      quantity: intended === null || intended === undefined ? '' : String(intended),
    },
  };
}

function cacheCurrent() { state.cache.set(viewKey(), state.cards); }

function setSaveState(card, value, cardNode) {
  card.saveState = value;
  const node = cardNode?.querySelector('.save-state') || document.querySelector(`[data-card-key="${CSS.escape(cardKey(card))}"] .save-state`);
  if (node) {
    node.dataset.state = value;
    node.textContent = ({unsaved: 'Unsaved', saving: 'Saving', saved: 'Saved', failed: 'Save failed'})[value] || value;
  }
  if (cardNode) cardNode.dataset.dirty = String(card.dirty);
}

function markDirty(card, cardNode) {
  clearCopilotRequestIds(card);
  card.dirty = true;
  setSaveState(card, 'unsaved', cardNode);
  $('#save-all').disabled = false;
}

function setFieldError(card, name, message) {
  if (message) card.fieldErrors[name] = message;
  else delete card.fieldErrors[name];
}

function normalizePhotoOrder(card) {
  card.draft.photos.forEach((photo, index) => { photo.position = index; });
  if (card.draft.photos.length && !card.draft.photos.some(photo => photo.is_main)) card.draft.photos[0].is_main = true;
  let mainSeen = false;
  for (const photo of card.draft.photos) {
    if (photo.is_main && !mainSeen) mainSeen = true;
    else if (photo.is_main) photo.is_main = false;
  }
}

function serializeCard(card) {
  const errors = {};
  const draft = clone(card.draft);
  try { draft.base_price_cents = parsePriceCents(card._raw.price); } catch (error) { errors.base_price_cents = error.message; }
  try { draft.width_eighths = parseEighths(card._raw.width); } catch (error) { errors.width_eighths = error.message; }
  try { draft.height_eighths = parseEighths(card._raw.height); } catch (error) { errors.height_eighths = error.message; }
  if (draft.inventory.quantity_changed) {
    try { draft.inventory.intended_available_quantity = parseWhole(card._raw.quantity, {allowBlank: true, label: 'Available quantity'}); }
    catch (error) { errors.intended_available_quantity = error.message; }
  } else {
    draft.inventory.intended_available_quantity = null;
  }
  draft.inventory.captured_version = card.inventoryVersion;
  draft.category = draft.category?.trim() || null;
  draft.title = draft.title.trim();
  draft.description = draft.description.trim();
  if (draft.made_to_order === 'yes' && draft.production_method === 'unknown') {
    errors.production_method = 'Choose how this made-to-order product will be produced.';
  }
  draft.compliance = normalizeCompliance(draft.compliance);
  draft.photos = draft.photos.map(({asset_id, alt, position, is_main}) => ({asset_id, alt: String(alt || '').trim(), position, is_main: is_main === true}));
  if (draft.photos.length > MAX_PHOTOS) errors.photos = 'An artwork may have at most four photos.';
  if (draft.photos.length && draft.photos.filter(photo => photo.is_main).length !== 1) errors.photos = 'Choose exactly one main photo.';
  const seenConfigurations = new Set();
  draft.configurations = draft.configurations.map((configuration, index) => {
    let addOn = null;
    try { addOn = parsePriceCents(configuration._price); }
    catch (error) { errors[`configuration_${index}_price`] = error.message; }
    if (seenConfigurations.has(configuration.id)) errors.configurations = 'Configuration identifiers must be unique.';
    seenConfigurations.add(configuration.id);
    return {id: configuration.id, label: configuration.label.trim(), enabled: configuration.enabled === true, price_add_on_cents: addOn, packing_profile_id: configuration.packing_profile_id || null};
  });
  card.fieldErrors = errors;
  if (Object.keys(errors).length) {
    const error = new Error('Correct the highlighted fields before saving.');
    error.fieldErrors = errors;
    throw error;
  }
  return draft;
}

function inputLabel(labelText, input) {
  const label = el('label', labelText);
  label.append(input);
  return label;
}

function textInput(card, cardNode, field, labelText, options = {}) {
  const input = el(options.multiline ? 'textarea' : 'input', null, options.multiline ? {rows: options.rows || 4} : {type: options.type || 'text'});
  if (options.list) input.setAttribute('list', options.list);
  if (options.maxLength) input.maxLength = options.maxLength;
  input.value = card.draft[field] ?? '';
  input.addEventListener('input', () => { card.draft[field] = input.value; markDirty(card, cardNode); });
  return inputLabel(labelText, input);
}

function rawInput(card, cardNode, rawField, labelText, options = {}) {
  const input = el('input', null, {type: options.type || 'text', inputMode: options.inputMode || 'decimal'});
  input.value = card._raw[rawField] || '';
  if (options.placeholder) input.placeholder = options.placeholder;
  input.addEventListener('input', () => {
    card._raw[rawField] = input.value;
    if (rawField === 'quantity') card.draft.inventory.quantity_changed = true;
    markDirty(card, cardNode);
  });
  return inputLabel(labelText, input);
}

function dimensionControl(card, cardNode, rawField, dataField, labelText) {
  const wrap = el('div', null, {class: 'measurement'});
  const input = el('input', null, {type: 'text', inputMode: 'decimal', placeholder: '12 3/8'});
  input.value = card._raw[rawField] || '';
  input.setAttribute('aria-label', `${labelText} in inches`);
  input.addEventListener('input', () => { card._raw[rawField] = input.value; markDirty(card, cardNode); });
  const label = inputLabel(labelText, input);
  const minus = el('button', '−', {type: 'button', ariaLabel: `Decrease ${labelText} by one eighth inch`});
  const plus = el('button', '+', {type: 'button', ariaLabel: `Increase ${labelText} by one eighth inch`});
  const step = direction => {
    let current = null;
    try { current = parseEighths(card._raw[rawField]); } catch { current = card.draft[dataField]; }
    const next = stepEighths(current, direction);
    card.draft[dataField] = next;
    card._raw[rawField] = next === null ? '' : formatEighths(next).replace(/ in$/, '');
    input.value = card._raw[rawField];
    markDirty(card, cardNode);
  };
  minus.addEventListener('click', () => step(-1));
  plus.addEventListener('click', () => step(1));
  wrap.append(label, minus, plus);
  return wrap;
}

function renderErrors(card, cardNode) {
  const list = cardNode.querySelector('.validation-list');
  replace(list);
  const messages = [...Object.values(card.fieldErrors || {}), ...Object.values(card.validation?.field_errors || {})].filter(Boolean);
  for (const message of new Set(messages)) list.append(el('li', message));
  list.hidden = messages.length === 0;
}

function renderPhotos(card, cardNode, container) {
  const grid = el('div', null, {class: 'photo-grid'});
  for (const photo of card.draft.photos) {
    const photoCard = el('div', null, {class: 'photo-card'});
    const image = el('img', null, {alt: photo.alt || `${card.draft.title || 'Artwork'} photo`});
    const safe = safeAdminMedia(photo.preview_url);
    if (safe) void privateImage(image, safe);
    else if (photo.legacy_path && /^\/art-00[1-9]-[1-4]\.jpg$/.test(photo.legacy_path)) image.src = photo.legacy_path;
    else image.hidden = true;
    const main = el('input', null, {type: 'radio', name: `main-${cardKey(card)}`, checked: photo.is_main});
    main.addEventListener('change', () => {
      card.draft.photos.forEach(item => { item.is_main = item === photo; });
      markDirty(card, cardNode); renderCards();
    });
    const mainLabel = el('label', null, {class: 'sale-row'}); mainLabel.append(main, document.createTextNode(' Main photo'));
    const alt = el('input', null, {type: 'text', value: photo.alt, maxLength: 300});
    alt.setAttribute('aria-label', 'Photo description');
    alt.addEventListener('input', () => { photo.alt = alt.value; markDirty(card, cardNode); });
    const actions = el('div', null, {class: 'photo-actions'});
    const move = direction => {
      const index = card.draft.photos.indexOf(photo), target = index + direction;
      if (target < 0 || target >= card.draft.photos.length) return;
      [card.draft.photos[index], card.draft.photos[target]] = [card.draft.photos[target], card.draft.photos[index]];
      normalizePhotoOrder(card); markDirty(card, cardNode); renderCards();
    };
    const up = el('button', 'Move up', {type: 'button', class: 'secondary', disabled: photo.position === 0}); up.addEventListener('click', () => move(-1));
    const down = el('button', 'Move down', {type: 'button', class: 'secondary', disabled: photo.position === card.draft.photos.length - 1}); down.addEventListener('click', () => move(1));
    const replaceButton = el('button', 'Replace', {type: 'button', class: 'secondary'});
    const replaceInput = el('input', null, {type: 'file', accept: '.heic,.heif,image/heic,image/heif,image/jpeg,image/png,image/webp', hidden: true});
    replaceButton.addEventListener('click', () => replaceInput.click());
    replaceInput.addEventListener('change', () => { if (replaceInput.files[0]) void uploadFiles(card, cardNode, [replaceInput.files[0]], photo.asset_id); });
    const remove = el('button', 'Remove', {type: 'button', class: 'danger'});
    remove.addEventListener('click', () => {
      card.draft.photos = card.draft.photos.filter(item => item !== photo);
      normalizePhotoOrder(card); markDirty(card, cardNode); renderCards();
    });
    actions.append(up, down, replaceButton, replaceInput, remove);
    photoCard.append(image, mainLabel, inputLabel('Photo description', alt), actions);
    grid.append(photoCard);
  }
  const uploadBox = el('div', null, {class: 'upload-box'});
  uploadBox.append(el('p', `JPEG, PNG, WebP, HEIC, or HEIF. The backend converts every accepted upload to private WebP derivatives. Up to ${MAX_PHOTOS} photos, 5 MiB each, 16 MP, and 8192 px per side.`));
  const file = el('input', null, {type: 'file', accept: '.heic,.heif,image/heic,image/heif,image/jpeg,image/png,image/webp', multiple: true, disabled: card.state === 'archived' || card.draft.photos.length >= MAX_PHOTOS});
  const progress = el('p', '', {class: 'progress', ariaLive: 'polite'});
  file.addEventListener('change', () => { if (file.files.length) void uploadFiles(card, cardNode, [...file.files], null, progress); });
  uploadBox.append(inputLabel('Add photos', file), progress);
  container.append(grid, uploadBox);
}

async function ensureSaved(card) {
  if (!card.id || card.dirty) {
    const succeeded = await saveCards([card]);
    if (!succeeded) throw new Error('Save the draft before uploading a photo.');
  }
}

async function uploadFiles(card, cardNode, files, replaceAssetId = null, progressNode = null) {
  if (replaceAssetId && files.length !== 1) return;
  const availableSlots = replaceAssetId ? 1 : MAX_PHOTOS - card.draft.photos.length;
  if (files.length > availableSlots) { announce(`Only ${availableSlots} more photo${availableSlots === 1 ? '' : 's'} can be added.`, true); return; }
  for (const file of files) {
    const contentType = uploadMimeType(file);
    if (!SUPPORTED_IMAGE_TYPES.has(contentType)) { announce(`${file.name}: supported types are JPEG, PNG, WebP, HEIC, and HEIF.`, true); continue; }
    if (!file.size || file.size > MAX_UPLOAD_BYTES) { announce(`${file.name}: file must be no larger than 5 MiB.`, true); continue; }
    try {
      await ensureSaved(card);
      const allocation = await sendJSON('/api/admin/uploads', 'POST', {artwork_id: card.id, expected_version: card.version, idempotency_key: uuid(), replace_asset_id: replaceAssetId, filename: file.name, content_type: contentType, byte_size: file.size});
      const uploadId = allocation.upload_id || allocation.id;
      if (!uploadId) throw new Error('Upload allocation failed.');
      if (progressNode) progressNode.textContent = `${file.name}: 0%`;
      const result = await privateUpload(allocation.upload_url || `/api/admin/uploads/${uploadId}`, file, contentType, percent => {
        const node = progressNode || cardNode.querySelector('.progress');
        if (node) node.textContent = `${file.name}: ${percent}%`;
      });
      if (result.artwork) {
        clearCopilotRequestIds(card);
        Object.assign(card, normalizeCard(result.artwork));
      }
      else {
        if (result.asset) {
          const newPhoto = normalizePhoto({...result.asset, is_main: replaceAssetId ? card.draft.photos.find(photo => photo.asset_id === replaceAssetId)?.is_main : card.draft.photos.length === 0}, 0);
          const index = card.draft.photos.findIndex(photo => photo.asset_id === replaceAssetId);
          if (index >= 0) card.draft.photos[index] = newPhoto; else card.draft.photos.push(newPhoto);
          normalizePhotoOrder(card);
        }
        clearCopilotRequestIds(card);
        card.version = result.version ?? card.version + 1;
      }
      card.dirty = false; setSaveState(card, 'saved', cardNode);
      announce(`${file.name} uploaded and attached to the private working revision.`);
      renderCards();
    } catch (error) {
      announce(error.message || `${file.name} could not be uploaded.`, true);
      setSaveState(card, 'failed', cardNode);
      if (error?.ambiguous === true) return;
    }
  }
}

function renderConfigurations(card, cardNode, container) {
  const list = el('div', null, {class: 'configurations'});
  for (const configuration of card.draft.configurations) {
    const row = el('div', null, {class: 'configuration'});
    const label = el('input', null, {type: 'text', value: configuration.label, maxLength: 120});
    label.addEventListener('input', () => { configuration.label = label.value; markDirty(card, cardNode); });
    const price = el('input', null, {type: 'text', value: configuration._price, inputMode: 'decimal', placeholder: '0.00'});
    price.addEventListener('input', () => { configuration._price = price.value; markDirty(card, cardNode); });
    const packing = el('select');
    packing.append(el('option', 'Select packing profile', {value: ''}));
    for (const profile of state.packingProfiles) packing.append(el('option', profile.label || profile.name || profile.id, {value: profile.id, selected: configuration.packing_profile_id === profile.id}));
    packing.addEventListener('change', () => { configuration.packing_profile_id = packing.value || null; markDirty(card, cardNode); });
    const enabled = el('input', null, {type: 'checkbox', checked: configuration.enabled});
    enabled.addEventListener('change', () => { configuration.enabled = enabled.checked; markDirty(card, cardNode); });
    const enabledLabel = el('label', null, {class: 'enabled'}); enabledLabel.append(enabled, document.createTextNode(' Enabled'));
    const remove = el('button', 'Remove', {type: 'button', class: 'danger'});
    remove.addEventListener('click', () => { card.draft.configurations = card.draft.configurations.filter(item => item !== configuration); markDirty(card, cardNode); renderCards(); });
    row.append(inputLabel('Choice label', label), inputLabel('Price add-on (USD)', price), inputLabel('Packing profile', packing), enabledLabel, remove);
    list.append(row);
  }
  const add = el('button', 'Add frame / configuration choice', {type: 'button', class: 'secondary'});
  add.addEventListener('click', () => {
    card.draft.configurations.push(normalizeConfiguration({id: uuid(), enabled: true, price_add_on_cents: 0}));
    markDirty(card, cardNode); renderCards();
  });
  container.append(list, add);
}

function disclosureSelect(card, cardNode, field, labelText, choices = TRI_STATE_OPTIONS) {
  const select = el('select');
  for (const [value, label] of choices) select.append(el('option', label, {value, selected: card.draft.compliance[field] === value}));
  select.addEventListener('change', () => {
    card.draft.compliance[field] = select.value;
    markDirty(card, cardNode);
  });
  return inputLabel(labelText, select);
}

function normalizeCopySuggestion(payload) {
  const source = payload?.suggestion || payload?.suggestions || payload?.copy || payload;
  if (!source || typeof source !== 'object' || Array.isArray(source)) throw new Error('The assistant returned an unexpected suggestion. No draft fields were changed.');
  const text = value => typeof value === 'string' && value.trim() ? value.trim() : null;
  const rawAlt = Array.isArray(source.alt_texts) ? source.alt_texts : Array.isArray(source.photo_alt_texts) ? source.photo_alt_texts : [];
  const altTexts = rawAlt.map((item, index) => {
    if (typeof item === 'string') return {index, asset_id: null, alt: text(item)};
    return {
      index: Number.isSafeInteger(item?.index) ? item.index : index,
      asset_id: text(item?.asset_id),
      alt: text(item?.alt_text ?? item?.alt ?? item?.text),
    };
  }).filter(item => item.alt);
  const observations = (Array.isArray(source.observations) ? source.observations : []).map((item) => ({
    code: text(item?.code),
    summary: text(item?.summary),
    evidence: text(item?.evidence),
    asset_id: text(item?.asset_id),
    confidence: typeof item?.confidence === 'number' && Number.isFinite(item.confidence) ? Math.max(0, Math.min(1, item.confidence)) : null,
  })).filter(item => item.summary && item.evidence);
  const suggestion = {
    title: text(source.title),
    description: text(source.description),
    category: text(source.category),
    visible_condition: text(source.visible_condition ?? source.condition),
    alt_texts: altTexts,
    observations,
    uncertainties: (Array.isArray(source.uncertainties) ? source.uncertainties : []).map(text).filter(Boolean),
  };
  if (!suggestion.title && !suggestion.description && !suggestion.category && !suggestion.visible_condition && !suggestion.alt_texts.length) {
    throw new Error('The assistant did not return any usable suggestions. No draft fields were changed.');
  }
  return suggestion;
}

function applyCopilotSuggestion(card, field = 'all') {
  const suggestion = card.copilot?.suggestion;
  if (!suggestion) return;
  if ((field === 'all' || field === 'title') && suggestion.title) card.draft.title = suggestion.title;
  if ((field === 'all' || field === 'description') && suggestion.description) card.draft.description = suggestion.description;
  if ((field === 'all' || field === 'category') && suggestion.category) card.draft.category = suggestion.category;
  if ((field === 'all' || field === 'visible_condition') && suggestion.visible_condition) {
    const condition = `Visible condition: ${suggestion.visible_condition}`;
    if (!card.draft.description.includes(condition)) card.draft.description = [card.draft.description.trim(), condition].filter(Boolean).join('\n\n');
  }
  if (field === 'all' || field === 'alt_texts') {
    for (const item of suggestion.alt_texts || []) {
      const photo = item.asset_id
        ? card.draft.photos.find(candidate => candidate.asset_id === item.asset_id)
        : card.draft.photos[item.index];
      if (photo) photo.alt = item.alt;
    }
  }
  markDirty(card);
  card.copilot.message = 'Suggestions were applied only to the unsaved form. Review them, then save explicitly.';
  renderCards();
}

function copilotUnavailableMessage(error) {
  const code = error?.details?.details?.code;
  if ([404, 501].includes(error?.status) || (error?.status === 503 && code === 'AI_ASSIST_UNAVAILABLE')) return 'Listing Copilot is not configured yet. No draft fields were changed.';
  if (error?.status === 503) return 'Listing Copilot is temporarily unavailable. No draft fields were changed; try again later.';
  return error?.message || 'Listing Copilot could not complete the request. No draft fields were changed.';
}

function copilotRequestIds(card) {
  if (!card.copilot.requestIds || typeof card.copilot.requestIds !== 'object') {
    card.copilot.requestIds = {copy: null, compliance: null};
  }
  pruneStaleCopilotRequestIds(card);
  for (const action of ['copy', 'compliance']) {
    if (!COPILOT_REQUEST_ID.test(card.copilot.requestIds[action] || '')) {
      card.copilot.requestIds[action] = readCopilotRequestId(card, action);
    }
  }
  return card.copilot.requestIds;
}

function pruneStaleCopilotRequestIds(card) {
  if (!card.id || !Number.isSafeInteger(card.version)) return;
  const prefix = `nyahsark:copilot-request:${encodeURIComponent(card.id)}:`;
  const current = new Set(['copy', 'compliance'].map(action => `${prefix}${card.version}:${action}`));
  for (const key of copilotRequestMemory.keys()) {
    if (key.startsWith(prefix) && !current.has(key)) copilotRequestMemory.delete(key);
  }
  try {
    const stale = [];
    for (let index = 0; index < sessionStorage.length; index += 1) {
      const key = sessionStorage.key(index);
      if (key?.startsWith(prefix) && !current.has(key)) stale.push(key);
    }
    for (const key of stale) sessionStorage.removeItem(key);
  } catch {}
}

function copilotRequestStorageKey(card, action) {
  if (!card.id || !Number.isSafeInteger(card.version) || !['copy', 'compliance'].includes(action)) return null;
  return `nyahsark:copilot-request:${encodeURIComponent(card.id)}:${card.version}:${action}`;
}

function readCopilotRequestId(card, action) {
  const key = copilotRequestStorageKey(card, action);
  if (!key) return null;
  const remembered = copilotRequestMemory.get(key);
  if (COPILOT_REQUEST_ID.test(remembered || '')) return remembered;
  try {
    const stored = sessionStorage.getItem(key);
    if (COPILOT_REQUEST_ID.test(stored || '')) {
      copilotRequestMemory.set(key, stored);
      return stored;
    }
  } catch {}
  return null;
}

function writeCopilotRequestId(card, action, requestId) {
  const key = copilotRequestStorageKey(card, action);
  if (!key || !COPILOT_REQUEST_ID.test(requestId || '')) return;
  copilotRequestMemory.set(key, requestId);
  try { sessionStorage.setItem(key, requestId); } catch {}
}

function removeCopilotRequestId(card, action) {
  const key = copilotRequestStorageKey(card, action);
  if (!key) return;
  copilotRequestMemory.delete(key);
  try { sessionStorage.removeItem(key); } catch {}
}

function retainedCopilotRequestId(card, action) {
  const requests = copilotRequestIds(card);
  requests[action] ||= uuid();
  writeCopilotRequestId(card, action, requests[action]);
  return requests[action];
}

function clearCopilotRequestIds(card, action = null) {
  const requests = copilotRequestIds(card);
  if (action) {
    removeCopilotRequestId(card, action);
    requests[action] = null;
  }
  else {
    removeCopilotRequestId(card, 'copy');
    removeCopilotRequestId(card, 'compliance');
    requests.copy = null;
    requests.compliance = null;
  }
}

function startNewCopilotAction(card, action) {
  clearCopilotRequestIds(card, action);
  card.copilot.message = action === 'copy'
    ? 'The retained wording request was cleared. The next request will be a new AI action.'
    : 'The retained review request was cleared. The next review will be a new AI action.';
  renderCards();
}

function copilotReady(card) {
  return Boolean(card.id) && !card.dirty && card.state !== 'archived' && !card.copilot.busy;
}

async function requestCopySuggestion(card) {
  if (!copilotReady(card)) {
    card.copilot.message = card.dirty ? 'Save the current draft before asking for suggestions.' : 'Save this artwork before asking for suggestions.';
    renderCards();
    return;
  }
  card.copilot.busy = true;
  card.copilot.message = 'Preparing editable wording suggestions…';
  const requestId = retainedCopilotRequestId(card, 'copy');
  renderCards();
  try {
    const result = await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/assist/draft-copy`, 'POST', {
      expected_version: card.version,
      request_id: requestId,
    });
    card.copilot.suggestion = normalizeCopySuggestion(result);
    clearCopilotRequestIds(card, 'copy');
    card.copilot.message = result.message || 'Suggestions are ready. Nothing has been saved or published.';
    announce('Listing wording suggestions are ready for review.');
  } catch (error) {
    card.copilot.message = copilotUnavailableMessage(error);
    announce(card.copilot.message, true);
  } finally {
    card.copilot.busy = false;
    renderCards();
  }
}

async function requestComplianceAssessment(card) {
  if (!copilotReady(card)) {
    card.copilot.message = card.dirty ? 'Save the current disclosures before running canonical review.' : 'Save this artwork before running canonical review.';
    renderCards();
    return;
  }
  card.copilot.busy = true;
  card.copilot.message = 'Checking the saved revision against the canonical listing policy…';
  const requestId = retainedCopilotRequestId(card, 'compliance');
  renderCards();
  try {
    const result = await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/compliance/assess`, 'POST', {
      expected_version: card.version,
      request_id: requestId,
    });
    const nextAssessment = result.assessment || result.compliance_assessment || result;
    const assessmentChanged = card.copilot.assessment?.id !== nextAssessment?.id;
    card.copilot.assessment = nextAssessment;
    if (assessmentChanged) {
      card.copilot.priceGuidance = null;
      card.copilot.reviewNote = '';
      card.copilot.escalationStage = 'seller_clarification';
      card.copilot.escalationOutcome = 'requested';
      card.copilot.escalationReviewerRole = '';
      card.copilot.escalationNote = '';
      card.copilot.escalations = [];
    }
    if (result.suggestion) card.copilot.suggestion = normalizeCopySuggestion(result);
    clearCopilotRequestIds(card, 'compliance');
    card.copilot.message = result.message || 'Canonical review completed for this saved revision.';
    announce('Canonical listing review completed.');
  } catch (error) {
    card.copilot.message = copilotUnavailableMessage(error);
    announce(card.copilot.message, true);
  } finally {
    card.copilot.busy = false;
    renderCards();
  }
}

function effectiveComplianceDecision(card) {
  return String(card.copilot?.assessment?.effective_decision || card.copilot?.assessment?.decision || '').toLowerCase();
}

function normalizePriceGuidance(payload) {
  const source = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
  const initial = source.initial && typeof source.initial === 'object' && !Array.isArray(source.initial) ? source.initial : null;
  const markdown = source.markdown && typeof source.markdown === 'object' && !Array.isArray(source.markdown) ? source.markdown : null;
  const evidence = source.evidence && typeof source.evidence === 'object' && !Array.isArray(source.evidence) ? source.evidence : {};
  if (!initial && !markdown) throw new Error('Price guidance returned an unexpected response. No price was changed.');
  return {initial, markdown, evidence};
}

async function requestPriceGuidance(card) {
  if (!copilotReady(card)) {
    card.copilot.message = card.dirty ? 'Save the current listing before asking for price guidance.' : 'Save this artwork before asking for price guidance.';
    renderCards();
    return;
  }
  if (!['allow', 'human_approved'].includes(effectiveComplianceDecision(card))) {
    card.copilot.message = 'Canonical listing review must allow this exact revision before price guidance is available.';
    renderCards();
    return;
  }
  let floor;
  try {
    floor = parsePriceCents(card.copilot.priceFloor, {allowBlank: false, positive: true});
    const current = parsePriceCents(card._raw.price, {allowBlank: true, positive: true});
    if (current !== null && floor > current) throw new Error('Seller floor cannot be higher than the saved price.');
  } catch (error) {
    card.copilot.message = error.message;
    renderCards();
    return;
  }
  card.copilot.busy = true;
  card.copilot.message = 'Checking verified sales and server-owned listing activity…';
  renderCards();
  try {
    const result = await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/assist/price`, 'POST', {
      expected_version: card.version,
      seller_floor_cents: floor,
    });
    card.copilot.priceGuidance = normalizePriceGuidance(result);
    if (Number.isSafeInteger(result.pricing_preference?.seller_floor_cents)) {
      card.copilot.priceFloor = formatPriceInput(result.pricing_preference.seller_floor_cents);
    }
    card.copilot.message = result.message || 'Advisory price guidance is ready. No price was changed.';
    announce('Advisory price guidance is ready for review.');
  } catch (error) {
    card.copilot.message = error?.message || 'Price guidance could not be prepared. No price was changed.';
    announce(card.copilot.message, true);
  } finally {
    card.copilot.busy = false;
    renderCards();
  }
}

function applyPriceGuidance(card, cents, label) {
  if (!Number.isSafeInteger(cents) || cents < 1) return;
  card._raw.price = formatPriceInput(cents);
  card.draft.base_price_cents = cents;
  markDirty(card);
  card.copilot.message = `${label} was applied only to the unsaved form. Sarah can change or discard it before saving.`;
  renderCards();
}

async function submitHumanReview(card, decision) {
  const note = card.copilot.reviewNote.trim();
  if (!note) {
    card.copilot.message = 'Enter a review or appeal note before recording a human decision.';
    renderCards();
    return;
  }
  if (!copilotReady(card)) {
    card.copilot.message = 'Save the current draft before recording a human review decision.';
    renderCards();
    return;
  }
  card.copilot.busy = true;
  card.copilot.message = 'Recording the human review decision…';
  renderCards();
  try {
    const result = await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/compliance/review`, 'POST', {expected_version: card.version, decision, note});
    const assessment = result.assessment || result.compliance_assessment || result.decision;
    card.copilot.assessment = typeof assessment === 'string' ? {decision: assessment} : assessment || card.copilot.assessment;
    card.copilot.reviewNote = '';
    card.copilot.message = result.message || 'Human review decision recorded in the audit history.';
    announce('Human compliance review recorded.');
  } catch (error) {
    card.copilot.message = copilotUnavailableMessage(error);
    announce(card.copilot.message, true);
  } finally {
    card.copilot.busy = false;
    renderCards();
  }
}

async function submitReviewEscalation(card) {
  const note = card.copilot.escalationNote.trim();
  const reviewerRole = card.copilot.escalationReviewerRole.trim();
  if (reviewerRole.length < 2) {
    card.copilot.message = 'Enter who provided or requested the consultation.';
    renderCards();
    return;
  }
  if (note.length < 8) {
    card.copilot.message = 'Enter a consultation note of at least 8 characters.';
    renderCards();
    return;
  }
  if (!copilotReady(card) || !card.copilot.assessment) {
    card.copilot.message = 'Save the current draft and run canonical review before recording a consultation.';
    renderCards();
    return;
  }
  card.copilot.busy = true;
  card.copilot.message = 'Recording the consultation in the compliance history…';
  renderCards();
  try {
    const result = await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/compliance/escalate`, 'POST', {
      expected_version: card.version,
      stage: card.copilot.escalationStage,
      outcome: card.copilot.escalationOutcome,
      reviewer_role: reviewerRole,
      note,
    });
    if (Array.isArray(result.escalations)) card.copilot.escalations = result.escalations;
    else if (result.escalation) card.copilot.escalations = [...card.copilot.escalations, result.escalation];
    card.copilot.escalationOutcome = 'requested';
    card.copilot.escalationReviewerRole = '';
    card.copilot.escalationNote = '';
    card.copilot.message = result.message || 'Consultation recorded in the compliance history.';
    announce('Compliance consultation recorded.');
  } catch (error) {
    card.copilot.message = copilotUnavailableMessage(error);
    announce(card.copilot.message, true);
  } finally {
    card.copilot.busy = false;
    renderCards();
  }
}

function renderCopySuggestion(card, container) {
  const suggestion = card.copilot.suggestion;
  if (!suggestion) return;
  const panel = el('section', null, {class: 'copilot-suggestion', ariaLabel: 'Editable assistant suggestions'});
  panel.append(el('h4', 'Suggested wording'));
  const fields = [
    ['title', 'Title'], ['description', 'Description'], ['category', 'Category'], ['visible_condition', 'Visible condition'],
  ];
  for (const [field, label] of fields) {
    if (!suggestion[field]) continue;
    const item = el('div', null, {class: 'suggestion-item'});
    item.append(el('strong', label), el('p', suggestion[field]));
    const apply = el('button', `Apply ${label.toLowerCase()}`, {type: 'button', class: 'secondary'});
    apply.addEventListener('click', () => applyCopilotSuggestion(card, field));
    item.append(apply); panel.append(item);
  }
  if (suggestion.alt_texts?.length) {
    const item = el('div', null, {class: 'suggestion-item'});
    item.append(el('strong', 'Photo descriptions'));
    const list = el('ul');
    for (const alt of suggestion.alt_texts) list.append(el('li', alt.alt));
    item.append(list);
    const apply = el('button', 'Apply photo descriptions', {type: 'button', class: 'secondary'});
    apply.addEventListener('click', () => applyCopilotSuggestion(card, 'alt_texts'));
    item.append(apply); panel.append(item);
  }
  if (suggestion.uncertainties?.length) {
    panel.append(el('strong', 'Seller verification needed'));
    const list = el('ul', null, {class: 'copilot-uncertainties'});
    for (const uncertainty of suggestion.uncertainties) list.append(el('li', uncertainty));
    panel.append(list);
  }
  if (suggestion.observations?.length) {
    panel.append(el('strong', 'Bounded visual observations (not authentication)'));
    const list = el('ul', null, {class: 'copilot-observations'});
    for (const observation of suggestion.observations) {
      const confidence = observation.confidence === null ? '' : ` Confidence: ${Math.round(observation.confidence * 100)}%.`;
      list.append(el('li', `${observation.summary} Evidence: ${observation.evidence}.${confidence}`));
    }
    panel.append(list);
  }
  const applyAll = el('button', 'Apply all suggested wording', {type: 'button', class: 'primary'});
  applyAll.addEventListener('click', () => applyCopilotSuggestion(card));
  panel.append(applyAll, el('p', 'Applying suggestions changes only this unsaved form. It never saves or publishes.', {class: 'help'}));
  container.append(panel);
}

function renderPriceGuidance(card, container) {
  const wrapper = el('section', null, {class: 'copilot-pricing', ariaLabel: 'Advisory price guidance'});
  wrapper.append(
    el('h4', 'Advisory price guidance'),
    el('p', 'Guidance uses verified store sales and server-owned activity only. It never changes a price automatically, and Sarah may override every suggestion.', {class: 'help'}),
  );
  const controls = el('div', null, {class: 'pricing-controls'});
  const floor = el('input', null, {
    type: 'text', inputMode: 'decimal', placeholder: 'Required', value: card.copilot.priceFloor || '', disabled: !copilotReady(card), required: true,
  });
  const request = el('button', card.copilot.busy ? 'Working…' : 'Get price guidance', {
    type: 'button', class: 'secondary', disabled: true,
  });
  const updateRequestButton = () => {
    let validFloor = false;
    try { validFloor = parsePriceCents(card.copilot.priceFloor, {allowBlank: false, positive: true}) > 0; } catch { validFloor = false; }
    request.disabled = !copilotReady(card) || !validFloor || !['allow', 'human_approved'].includes(effectiveComplianceDecision(card));
  };
  floor.addEventListener('input', () => { card.copilot.priceFloor = floor.value; updateRequestButton(); });
  request.addEventListener('click', () => void requestPriceGuidance(card));
  updateRequestButton();
  controls.append(inputLabel('Seller floor (USD, required)', floor), request);
  wrapper.append(
    controls,
    el('p', 'Enter the minimum Sarah is willing to accept after item costs, packing, seller-paid fees, and desired profit. It is saved as an audited pricing preference when guidance is requested.', {class: 'help'}),
  );
  if (!['allow', 'human_approved'].includes(effectiveComplianceDecision(card))) {
    wrapper.append(el('p', 'Complete canonical listing review for this saved revision before requesting price guidance.', {class: 'help'}));
  }

  const guidance = card.copilot.priceGuidance;
  if (guidance) {
    const initial = guidance.initial;
    const markdown = guidance.markdown;
    const results = el('div', null, {class: 'pricing-results'});
    const initialPanel = el('div', null, {class: 'pricing-result'});
    initialPanel.append(el('strong', 'Initial price guidance'));
    if (initial?.status === 'suggested' && Number.isSafeInteger(initial.low_cents) && Number.isSafeInteger(initial.midpoint_cents) && Number.isSafeInteger(initial.high_cents)) {
      const market = initial.market_range;
      if (initial.floor_applied && Number.isSafeInteger(market?.low_cents) && Number.isSafeInteger(market?.midpoint_cents) && Number.isSafeInteger(market?.high_cents)) {
        initialPanel.append(
          el('p', `Verified comparable market range: ${money(market.low_cents)}–${money(market.high_cents)}; midpoint ${money(market.midpoint_cents)}.`, {class: 'help'}),
          el('p', `Seller-floor-adjusted range: ${money(initial.low_cents)}–${money(initial.high_cents)}; midpoint ${money(initial.midpoint_cents)}.`),
        );
      } else {
        initialPanel.append(el('p', `Verified comparable market range: ${money(initial.low_cents)}–${money(initial.high_cents)}; midpoint ${money(initial.midpoint_cents)}.`));
      }
      initialPanel.append(
        el('p', `${initial.comparable_count || 0} verified comparable sale${initial.comparable_count === 1 ? '' : 's'} · ${String(initial.confidence || 'low')} confidence.`, {class: 'help'}),
      );
      const apply = el('button', `Apply ${money(initial.midpoint_cents)} midpoint`, {type: 'button', class: 'secondary'});
      apply.addEventListener('click', () => applyPriceGuidance(card, initial.midpoint_cents, 'The suggested midpoint'));
      initialPanel.append(apply);
    } else {
      initialPanel.append(el('p', initial?.reason || 'There is not enough verified comparable-sale evidence yet.', {class: 'help'}));
      const market = initial?.market_range;
      if (Number.isSafeInteger(market?.low_cents) && Number.isSafeInteger(market?.midpoint_cents) && Number.isSafeInteger(market?.high_cents)) {
        initialPanel.append(el('p', `Verified comparable market range: ${money(market.low_cents)}–${money(market.high_cents)}; midpoint ${money(market.midpoint_cents)}. Saved floor: ${money(initial.seller_floor_cents)}.`, {class: 'help'}));
      }
    }
    const markdownPanel = el('div', null, {class: 'pricing-result'});
    markdownPanel.append(el('strong', 'Listing-age adjustment'));
    if (markdown?.status === 'suggested' && Number.isSafeInteger(markdown.proposed_price_cents) && Number.isSafeInteger(markdown.suggested_markdown_percent)) {
      markdownPanel.append(
        el('p', `Consider ${markdown.suggested_markdown_percent}% off, to ${money(markdown.proposed_price_cents)}.`),
        el('p', Array.isArray(markdown.rationale) ? markdown.rationale.join(' ') : 'The recommendation uses listing age and verified buyer activity.', {class: 'help'}),
      );
      const apply = el('button', `Apply ${money(markdown.proposed_price_cents)}`, {type: 'button', class: 'secondary'});
      apply.addEventListener('click', () => applyPriceGuidance(card, markdown.proposed_price_cents, 'The suggested markdown'));
      markdownPanel.append(apply);
    } else {
      markdownPanel.append(el('p', markdown?.reason || 'There is not enough listing-age and buyer-activity evidence for a markdown.', {class: 'help'}));
    }
    results.append(initialPanel, markdownPanel);
    wrapper.append(results, el('p', 'Applying guidance changes only the unsaved price field. It never saves, publishes, or changes a live price.', {class: 'help'}));
  }
  container.append(wrapper);
}

function renderAssessment(card, container) {
  const assessment = card.copilot.assessment;
  const decision = String(assessment?.effective_decision || assessment?.decision || assessment?.status || 'not_checked').toLowerCase();
  const labels = {
    allow: 'Allowed by the current listing policy',
    human_approved: 'Approved after human review',
    review: 'Human review required',
    request_information: 'More information required',
    block: 'Sale listing blocked',
    human_blocked: 'Blocked after human review',
    pending: 'Review pending',
    error: 'Review could not be completed',
    not_checked: 'Not checked yet',
  };
  const status = el('div', null, {class: `copilot-status ${decision}`, role: 'status', ariaLive: 'polite'});
  status.append(el('strong', labels[decision] || 'Review status unavailable'));
  const reasons = assessment?.messages || assessment?.reasons || assessment?.reason_codes || [];
  if (Array.isArray(reasons) && reasons.length) {
    const list = el('ul');
    for (const reason of reasons) list.append(el('li', typeof reason === 'string' ? reason : reason.message || reason.code || 'Review note'));
    status.append(list);
  }
  const policy = assessment?.policy_version || assessment?.policyVersion;
  status.append(el('p', policy ? `Policy: ${policy}` : 'Policy: canonical-listing-v1', {class: 'help'}));
  container.append(status);
}

function renderListingCopilot(card, cardNode) {
  card.draft.compliance = normalizeCompliance(card.draft.compliance);
  card.copilot ||= {assessment: null, suggestion: null, priceGuidance: null, priceFloor: '', message: '', busy: false, reviewNote: '', escalationStage: 'seller_clarification', escalationOutcome: 'requested', escalationReviewerRole: '', escalationNote: '', escalations: []};
  card.copilot.priceGuidance ??= null;
  card.copilot.priceFloor ??= '';
  card.copilot.escalationStage ??= 'seller_clarification';
  card.copilot.escalationOutcome ??= 'requested';
  card.copilot.escalationReviewerRole ??= '';
  card.copilot.escalationNote ??= '';
  card.copilot.escalations = Array.isArray(card.copilot.escalations) ? card.copilot.escalations : [];
  const section = el('section', null, {class: 'card-section copilot-panel'});
  section.append(
    el('h3', 'Listing Copilot'),
    el('p', 'These disclosures and photographs support description drafting and canonical-policy screening. A photograph cannot prove a blessing, provenance, or relic authenticity.', {class: 'help'}),
  );

  const disclosures = el('fieldset', null, {class: 'compliance-disclosures'});
  disclosures.append(el('legend', 'Seller disclosures'));
  const grid = el('div', null, {class: 'field-grid three disclosure-grid'});
  grid.append(
    disclosureSelect(card, cardNode, 'object_kind', 'Object type', OBJECT_KIND_OPTIONS),
    disclosureSelect(card, cardNode, 'blessed_or_dedicated', 'Blessed or dedicated?'),
    disclosureSelect(card, cardNode, 'purported_relic', 'Claimed to be a relic?'),
    disclosureSelect(card, cardNode, 'contains_human_material', 'Contains human material?'),
    disclosureSelect(card, cardNode, 'provenance_known', 'Provenance known?'),
    disclosureSelect(card, cardNode, 'ecclesiastical_owner', 'Owned by a church or ecclesiastical entity?'),
    disclosureSelect(card, cardNode, 'authenticity_document', 'Relic authenticity document present?'),
    disclosureSelect(card, cardNode, 'spiritual_benefit_priced', 'Price includes a blessing or spiritual benefit?'),
  );
  const relicClaim = el('input', null, {type: 'text'});
  relicClaim.maxLength = 160;
  relicClaim.placeholder = 'Example: first-class, ex ossibus, contact relic';
  relicClaim.value = card.draft.compliance.relic_class_claim || '';
  relicClaim.addEventListener('input', () => {
    card.draft.compliance.relic_class_claim = relicClaim.value.trim() || null;
    markDirty(card, cardNode);
  });
  grid.append(inputLabel('Relic classification claimed (if any)', relicClaim));
  disclosures.append(grid);
  const attestation = el('input', null, {type: 'checkbox', checked: card.draft.compliance.seller_attested});
  attestation.addEventListener('change', () => { card.draft.compliance.seller_attested = attestation.checked; markDirty(card, cardNode); });
  const attestationLabel = el('label', null, {class: 'copilot-attestation'});
  attestationLabel.append(attestation, document.createTextNode(' I confirm these answers are accurate to the best of my knowledge and understand that AI observations are not authentication.'));
  disclosures.append(attestationLabel);
  section.append(disclosures);

  renderAssessment(card, section);
  const unavailableReason = !card.id ? 'Save this artwork to enable Listing Copilot.'
    : card.dirty ? 'Save the current draft and disclosures to enable analysis for the exact revision.'
      : card.state === 'archived' ? 'Restore this artwork before using Listing Copilot.' : '';
  if (unavailableReason) section.append(el('p', unavailableReason, {class: 'help copilot-prerequisite'}));

  const actions = el('div', null, {class: 'copilot-actions'});
  const retainedRequests = copilotRequestIds(card);
  const suggest = el('button', card.copilot.busy ? 'Working…' : retainedRequests.copy ? 'Retry the same wording request' : 'Draft description and alt text', {type: 'button', class: 'secondary', disabled: !copilotReady(card)});
  suggest.addEventListener('click', () => void requestCopySuggestion(card));
  const assess = el('button', card.copilot.busy ? 'Working…' : retainedRequests.compliance ? 'Retry the same canonical review' : 'Run canonical listing review', {type: 'button', class: 'secondary', disabled: !copilotReady(card)});
  assess.addEventListener('click', () => void requestComplianceAssessment(card));
  actions.append(suggest, assess);
  if (retainedRequests.copy) {
    const newCopy = el('button', 'Start a new wording action', {type: 'button', class: 'secondary', disabled: card.copilot.busy});
    newCopy.addEventListener('click', () => startNewCopilotAction(card, 'copy'));
    actions.append(newCopy);
  }
  if (retainedRequests.compliance) {
    const newCompliance = el('button', 'Start a new review action', {type: 'button', class: 'secondary', disabled: card.copilot.busy});
    newCompliance.addEventListener('click', () => startNewCopilotAction(card, 'compliance'));
    actions.append(newCompliance);
  }
  section.append(actions);

  if (card.copilot.message) section.append(el('p', card.copilot.message, {class: 'copilot-message', role: 'status', ariaLive: 'polite'}));
  renderCopySuggestion(card, section);
  renderPriceGuidance(card, section);

  const review = el('div', null, {class: 'copilot-review'});
  review.append(el('h4', 'Human review or appeal'));
  const note = el('textarea', null, {rows: 3, minLength: 8, maxLength: 2000, placeholder: 'Record the evidence, clarification, or appeal reason (at least 8 characters).'});
  note.value = card.copilot.reviewNote;
  const reviewActions = el('div', null, {class: 'copilot-actions'});
  const approve = el('button', 'Approve after review', {type: 'button', class: 'secondary'});
  const requestInfo = el('button', 'Request more information', {type: 'button', class: 'secondary'});
  const block = el('button', 'Block after review', {type: 'button', class: 'danger'});
  const currentDecision = String(card.copilot.assessment?.effective_decision || card.copilot.assessment?.decision || card.copilot.assessment?.status || 'not_checked').toLowerCase();
  const updateReviewButtons = () => {
    const disabled = !copilotReady(card) || card.copilot.reviewNote.trim().length < 8 || !card.copilot.assessment;
    const latestConsultation = card.copilot.escalations.at(-1);
    const priestCleared = ['local_priest', 'diocesan_chancery'].includes(latestConsultation?.stage) && latestConsultation?.outcome === 'cleared';
    approve.disabled = disabled || currentDecision !== 'review' || !priestCleared;
    requestInfo.disabled = disabled; block.disabled = disabled;
  };
  note.addEventListener('input', () => { card.copilot.reviewNote = note.value; updateReviewButtons(); });
  approve.addEventListener('click', () => void submitHumanReview(card, 'approve'));
  requestInfo.addEventListener('click', () => void submitHumanReview(card, 'request_information'));
  block.addEventListener('click', () => void submitHumanReview(card, 'block'));
  reviewActions.append(approve, requestInfo, block); updateReviewButtons();
  review.append(inputLabel('Review / appeal note', note), reviewActions);
  if (currentDecision === 'review') review.append(el('p', 'Approval becomes available only when the latest recorded local-priest or diocesan consultation is cleared.', {class: 'help'}));
  if (currentDecision === 'block') review.append(el('p', 'A hard block for an explicit relic sale or priced spiritual benefit cannot be overridden. The note can document an appeal or corrected evidence for a new revision.', {class: 'help'}));
  review.append(el('p', 'Human decisions are recorded separately from AI observations and should cite the evidence reviewed.', {class: 'help'}));

  const escalation = el('section', null, {class: 'copilot-escalation', ariaLabel: 'Canon-law consultation record'});
  escalation.append(
    el('h5', 'Record a consultation'),
    el('p', 'Use this record for Sarah’s clarification, a local priest’s consultation, or a diocesan referral. It records human consultation; it is not an AI canon-law judgment and cannot override a deterministic hard block.', {class: 'help'}),
  );
  const escalationFields = el('div', null, {class: 'escalation-fields'});
  const latestEscalation = card.copilot.escalations.at(-1);
  const terminalEscalation = ['cleared', 'blocked'].includes(latestEscalation?.outcome)
    || (latestEscalation?.stage === 'diocesan_chancery' && ['escalated', 'unable_to_resolve'].includes(latestEscalation?.outcome));
  let permittedStage = 'seller_clarification';
  let consultationHelp = 'Begin by recording Sarah’s seller clarification.';
  if (latestEscalation?.outcome === 'requested') {
    permittedStage = latestEscalation.stage;
    consultationHelp = 'Record the outcome of the requested consultation at the same stage.';
  } else if (latestEscalation?.stage === 'seller_clarification' && ['escalated', 'unable_to_resolve'].includes(latestEscalation.outcome)) {
    permittedStage = 'local_priest';
    consultationHelp = 'The next permitted step is consultation with a local priest.';
  } else if (latestEscalation?.stage === 'local_priest' && ['escalated', 'unable_to_resolve'].includes(latestEscalation.outcome)) {
    permittedStage = 'diocesan_chancery';
    consultationHelp = 'The next permitted step is the diocesan chancery or judicial vicar.';
  } else if (terminalEscalation) {
    permittedStage = latestEscalation.stage;
    consultationHelp = latestEscalation.outcome === 'cleared'
      ? 'The consultation is cleared; record the human review decision above.'
      : 'This consultation history is final. Keep the listing held unless changed facts produce a new assessment.';
  }
  const consultationLocked = currentDecision !== 'review' || terminalEscalation;
  card.copilot.escalationStage = permittedStage;
  const stage = el('select');
  for (const [value, label] of [
    ['seller_clarification', 'Sarah clarification'],
    ['local_priest', 'Local priest'],
    ['diocesan_chancery', 'Diocesan chancery / judicial vicar'],
  ]) stage.append(el('option', label, {value, selected: permittedStage === value, disabled: value !== permittedStage}));
  stage.disabled = consultationLocked;
  stage.addEventListener('change', () => { card.copilot.escalationStage = stage.value; });
  const outcome = el('select');
  const outcomeOptions = [
    ['requested', 'Consultation requested'],
    ['cleared', 'Cleared to continue review'],
    ['blocked', 'Advised not to list'],
    ['escalated', 'Escalated to next stage'],
    ['unable_to_resolve', 'Unable to resolve'],
  ].filter(([value]) => permittedStage !== 'seller_clarification' || value !== 'cleared');
  if (!outcomeOptions.some(([value]) => value === card.copilot.escalationOutcome)) card.copilot.escalationOutcome = 'requested';
  for (const [value, label] of outcomeOptions) outcome.append(el('option', label, {value, selected: card.copilot.escalationOutcome === value}));
  outcome.disabled = consultationLocked;
  outcome.addEventListener('change', () => { card.copilot.escalationOutcome = outcome.value; });
  const reviewerRole = el('input', null, {type: 'text', maxLength: 160, value: card.copilot.escalationReviewerRole, placeholder: 'Example: local parish priest'});
  reviewerRole.addEventListener('input', () => { card.copilot.escalationReviewerRole = reviewerRole.value; });
  escalationFields.append(inputLabel('Consultation stage', stage), inputLabel('Outcome', outcome), inputLabel('Person or role', reviewerRole));
  const escalationNote = el('textarea', null, {rows: 3, minLength: 8, maxLength: 4000, placeholder: 'Record what was asked, what evidence was considered, and the advice received.'});
  escalationNote.value = card.copilot.escalationNote;
  const recordEscalation = el('button', card.copilot.busy ? 'Working…' : 'Record consultation', {type: 'button', class: 'secondary'});
  const updateEscalationButton = () => {
    recordEscalation.disabled = consultationLocked || !copilotReady(card) || !card.copilot.assessment || card.copilot.escalationReviewerRole.trim().length < 2 || card.copilot.escalationNote.trim().length < 8;
  };
  reviewerRole.addEventListener('input', updateEscalationButton);
  escalationNote.addEventListener('input', () => { card.copilot.escalationNote = escalationNote.value; updateEscalationButton(); });
  recordEscalation.addEventListener('click', () => void submitReviewEscalation(card));
  updateEscalationButton();
  escalation.append(escalationFields, el('p', consultationHelp, {class: 'help'}), inputLabel('Consultation note', escalationNote), recordEscalation);
  if (card.copilot.escalations.length) {
    const history = el('ol', null, {class: 'escalation-history'});
    for (const item of card.copilot.escalations) {
      const stageLabel = String(item.stage || '').replaceAll('_', ' ');
      const outcomeLabel = String(item.outcome || '').replaceAll('_', ' ');
      const heading = [stageLabel, outcomeLabel, item.reviewer_role].filter(Boolean).join(' · ');
      const entry = el('li');
      entry.append(el('strong', heading || 'Consultation record'));
      if (item.note) entry.append(el('p', String(item.note)));
      if (Number.isSafeInteger(item.created_at)) entry.append(el('p', new Date(item.created_at * 1000).toLocaleString(), {class: 'help'}));
      history.append(entry);
    }
    escalation.append(el('h6', 'Consultation history'), history);
  }
  review.append(escalation);
  section.append(review);
  return section;
}

function stageMove(card, position) {
  const value = Number(position);
  if (!card.id || !Number.isSafeInteger(card.storePosition) || card.storePosition < 1 || card.state === 'archived') {
    announce('Only a ranked, non-archived artwork can be staged for this global order.', true); return;
  }
  if (!Number.isSafeInteger(value) || value < 1 || value > 1000) {
    announce('Choose a valid global store position from 1 to 1000.', true); return;
  }
  if (value === card.storePosition) {
    state.stagedMoves.delete(card.id);
    renderStagedMoves();
    announce('That artwork is already in the selected position.');
    return;
  }
  const existing = state.stagedMoves.get(card.id);
  state.stagedMoves.set(card.id, {
    artwork_id: card.id,
    from_position: card.storePosition,
    to_position: value,
    expected_version: existing?.expected_version ?? state.orderVersion,
    title: card.draft.title || card.stableId,
  });
  renderStagedMoves();
}

function renderStagedMoves() {
  const container = $('#staged-order');
  replace(container);
  if (!state.stagedMoves.size) container.textContent = 'No staged order changes.';
  for (const move of state.stagedMoves.values()) {
    const row = el('div', null, {class: 'staged-move'});
    row.append(el('span', `${move.title}: position ${move.from_position} → ${move.to_position}`));
    const remove = el('button', 'Undo', {type: 'button', class: 'link-button'});
    remove.addEventListener('click', () => { state.stagedMoves.delete(move.artwork_id); renderStagedMoves(); });
    row.append(remove); container.append(row);
  }
  $('#review-store-order').disabled = !state.stagedMoves.size || storeOrderReviewLoading;
  $('#discard-store-order').disabled = !state.stagedMoves.size || storeOrderReviewLoading;
}

function renderCard(card) {
  const node = el('article', null, {class: 'artwork-card', dataset: {cardKey: cardKey(card), dirty: String(card.dirty)}});
  const heading = el('div', null, {class: 'card-heading'});
  const titleArea = el('div');
  titleArea.append(el('h2', card.draft.title || 'Untitled artwork'));
  const meta = el('div', null, {class: 'card-heading-meta'});
  meta.append(el('span', card.stableId, {class: 'stable-id'}), el('span', statusLabel(card.state), {class: `state-badge ${card.state}`}));
  const saveState = el('span', ({unsaved: 'Unsaved', saving: 'Saving', saved: 'Saved', failed: 'Save failed'})[card.saveState], {class: 'save-state', dataset: {state: card.saveState}});
  meta.append(saveState); titleArea.append(meta);
  heading.append(titleArea);

  const identity = el('div', null, {class: 'field-grid'});
  identity.append(textInput(card, node, 'title', 'Title', {maxLength: 160}), textInput(card, node, 'category', 'Category (optional)', {list: 'category-options', maxLength: 80}));
  const description = textInput(card, node, 'description', 'Description', {multiline: true, rows: 5, maxLength: 10000});
  const commerce = el('div', null, {class: 'field-grid three'});
  commerce.append(rawInput(card, node, 'price', 'Base artwork price (USD)', {placeholder: 'Blank = not set'}), rawInput(card, node, 'quantity', 'Intended available quantity', {inputMode: 'numeric', placeholder: 'Blank = unknown'}));
  const sale = el('select'); sale.append(el('option', 'Display only', {value: 'display', selected: !card.draft.offered_for_sale}), el('option', 'Offered for sale', {value: 'sale', selected: card.draft.offered_for_sale}));
  sale.addEventListener('change', () => { card.draft.offered_for_sale = sale.value === 'sale'; markDirty(card, node); });
  commerce.append(inputLabel('Store availability', sale));
  const production = el('section', null, {class: 'card-section'});
  production.append(el('h3', 'Production details'));
  const productionFields = el('div', null, {class: 'field-grid'});
  const madeToOrder = el('select');
  for (const [value, label] of TRI_STATE_OPTIONS) madeToOrder.append(el('option', label, {value, selected: card.draft.made_to_order === value}));
  madeToOrder.addEventListener('change', () => { card.draft.made_to_order = madeToOrder.value; markDirty(card, node); });
  const productionMethod = el('select');
  for (const [value, label] of PRODUCTION_METHOD_OPTIONS) productionMethod.append(el('option', label, {value, selected: card.draft.production_method === value}));
  productionMethod.addEventListener('change', () => { card.draft.production_method = productionMethod.value; markDirty(card, node); });
  productionFields.append(inputLabel('Made to order?', madeToOrder), inputLabel('Production method', productionMethod));
  production.append(
    productionFields,
    el('p', 'For made-to-order products, choose the actual production method. The pictured product is a representative sample; Listing Copilot must not describe it as stocked inventory, and exact placement or color may vary.', {class: 'help'}),
  );
  const measurements = el('div', null, {class: 'field-grid'});
  measurements.append(dimensionControl(card, node, 'width', 'width_eighths', 'Width'), dimensionControl(card, node, 'height', 'height_eighths', 'Height'));
  const copilot = renderListingCopilot(card, node);

  const storeOrder = el('div', null, {class: 'card-section'}); storeOrder.append(el('h3', 'Legacy artwork position'));
  const orderControls = el('div', null, {class: 'order-actions'});
  const position = el('input', null, {type: 'number', min: 1, step: 1, value: card.storePosition ?? card.draft.requested_store_position ?? ''});
  position.setAttribute('aria-label', 'Legacy artwork position');
  if (card.state === 'draft') position.addEventListener('input', () => { card.draft.requested_store_position = position.value ? Number(position.value) : null; markDirty(card, node); });
  const move = el('button', card.state === 'draft' ? 'Set insertion position' : 'Stage move', {type: 'button', class: 'secondary'});
  move.addEventListener('click', () => card.state === 'draft' ? markDirty(card, node) : stageMove(card, position.value));
  const up = el('button', 'Move up', {type: 'button', class: 'secondary', disabled: !card.storePosition || card.state === 'archived'}); up.addEventListener('click', () => stageMove(card, Math.max(1, (card.storePosition || 1) - 1)));
  const down = el('button', 'Move down', {type: 'button', class: 'secondary', disabled: !card.storePosition || card.state === 'archived'}); down.addEventListener('click', () => stageMove(card, (card.storePosition || 0) + 1));
  orderControls.append(position, move, up, down); storeOrder.append(orderControls);

  const photos = el('section', null, {class: 'card-section'}); photos.append(el('h3', `Photos (${card.draft.photos.length}/${MAX_PHOTOS})`)); renderPhotos(card, node, photos);
  const configurations = el('section', null, {class: 'card-section'}); configurations.append(el('h3', 'Frame and packaging choices'), el('p', 'Each enabled choice uses the same artwork inventory. Enable unframed only when it is actually offered.', {class: 'help'})); renderConfigurations(card, node, configurations);
  const errors = el('ul', null, {class: 'validation-list', hidden: true});
  const actions = el('div', null, {class: 'card-actions'});
  const save = el('button', 'Save Draft', {type: 'button', class: 'primary'}); save.addEventListener('click', () => void saveCards([card]));
  const preview = el('button', 'Preview', {type: 'button', class: 'secondary'}); preview.addEventListener('click', () => void previewCard(card));
  const publish = el('button', card.state === 'published_changes' ? 'Publish Changes' : 'Publish', {type: 'button', class: 'secondary', disabled: card.state === 'archived'}); publish.addEventListener('click', () => void publishCard(card));
  const archive = el('button', card.state === 'draft' ? 'Archive Draft' : 'Remove from Store', {type: 'button', class: 'danger', hidden: card.state === 'archived'}); archive.addEventListener('click', () => void archiveCard(card));
  const restore = el('button', 'Restore Draft', {type: 'button', class: 'secondary', hidden: card.state !== 'archived'}); restore.addEventListener('click', () => void restoreCard(card));
  actions.append(save, preview, publish, archive, restore);
  const storefrontAuthoring = el('section', null, {class: 'card-section storefront-create-actions', hidden: !cardCanCreateMembership(card)});
  storefrontAuthoring.append(
    el('h3', 'Storefront membership drafts'),
    el('p', 'Create a separate unbound draft for an explicitly selected storefront. This does not publish the membership.', {class: 'help'})
  );
  const catholicMembership = el('button', 'Create Catholic/Christian draft', {type: 'button', class: 'secondary'});
  catholicMembership.addEventListener('click', () => openStorefrontAuthoringCreate(card, 'catholic-christian', catholicMembership));
  const hebrewMembership = el('button', 'Create Hebrew/Jewish draft', {type: 'button', class: 'secondary'});
  hebrewMembership.addEventListener('click', () => openStorefrontAuthoringCreate(card, 'hebrew-jewish', hebrewMembership));
  const storefrontButtons = el('div', null, {class: 'storefront-authoring-buttons'});
  storefrontButtons.append(catholicMembership, hebrewMembership);
  storefrontAuthoring.append(storefrontButtons);
  node.append(heading, identity, description, commerce, production, measurements, copilot, storeOrder, photos, configurations, errors, storefrontAuthoring, actions);
  renderErrors(card, node);
  return node;
}

function renderCards() {
  const container = $('#artwork-cards');
  replace(container);
  if (!state.cards.length) container.append(el('p', 'No artwork matches this page and filter.'));
  for (const card of state.cards) container.append(renderCard(card));
  $('#save-all').disabled = !currentDirtyCards().length || state.busy;
  renderPagination();
}

function renderCounts() {
  const container = $('#catalog-counts'); replace(container);
  const labels = {all: 'All', draft: 'Drafts', published: 'Published', published_changes: 'Published with unpublished changes', archived: 'Archived'};
  for (const [key, label] of Object.entries(labels)) if (Number.isSafeInteger(state.counts[key])) container.append(el('span', `${label}: ${state.counts[key]}`, {class: 'status-count'}));
}

function renderPagination() {
  const start = state.total ? Math.min(state.total, (state.page - 1) * PAGE_SIZE + 1) : 0;
  const end = state.total ? Math.min(state.total, start + state.cards.filter(card => card.id).length - 1) : 0;
  $('#page-summary').textContent = `Showing ${start}–${end} of ${state.total}`;
  $('#page-number').value = state.page;
  $('#page-number').max = Math.max(state.totalPages, state.page);
  $('#previous-page').disabled = state.page <= 1 || state.busy;
  $('#next-page').disabled = (state.page >= state.totalPages && !state.cache.has(viewKey(state.page + 1))) || state.busy;
}

function mergeDirty(serverCards, dirtyCards) {
  const dirty = new Map(dirtyCards.filter(card => card.dirty).map(card => [cardKey(card), card]));
  const merged = serverCards.map(card => dirty.get(cardKey(card)) || card);
  for (const card of dirty.values()) if (!merged.some(item => cardKey(item) === cardKey(card))) merged.push(card);
  return merged.slice(0, PAGE_SIZE);
}

async function loadArtworks({force = false} = {}) {
  const key = viewKey();
  if (!force && state.cache.has(key)) { state.cards = state.cache.get(key); renderCards(); return; }
  state.busy = true; renderPagination();
  try {
    const params = new URLSearchParams({page: String(state.page), q: state.query, status: state.filter});
    const data = await api(`/api/admin/artworks?${params}`);
    const rawItems = data.items || data.artworks || [];
    const serverCards = rawItems.map(normalizeCard);
    const old = state.cache.get(key) || [];
    state.cards = mergeDirty(serverCards, old);
    const pagination = data.pagination || data;
    state.page = pagination.page || state.page;
    state.total = pagination.total ?? data.total ?? rawItems.length;
    state.totalPages = pagination.total_pages ?? Math.max(1, Math.ceil(state.total / PAGE_SIZE));
    state.counts = data.counts || state.counts;
    state.categories = data.categories || state.categories;
    state.orderVersion = data.order_version ?? state.orderVersion;
    const options = $('#category-options'); replace(options, ...state.categories.map(value => el('option', null, {value})));
    state.cache.set(key, state.cards);
    renderCounts(); renderCards();
    announce('Artwork workspace loaded.');
  } catch (error) { announce(error.message, true); }
  finally { state.busy = false; renderCards(); }
}

function showResultErrors(card, result) {
  card.fieldErrors = result.field_errors || {save: result.error || 'Save failed.'};
  card.dirty = true; card.saveState = 'failed';
}

async function saveCards(cards) {
  const attempted = cards.filter(card => card.dirty);
  if (!attempted.length) return true;
  const items = [];
  for (const card of attempted) {
    try {
      const draft = serializeCard(card);
      items.push({id: card.id || undefined, client_id: card.clientId || undefined, expected_version: card.version, draft});
      card.saveState = 'saving';
    } catch (error) {
      card.fieldErrors = error.fieldErrors || {save: error.message}; card.saveState = 'failed';
    }
  }
  renderCards();
  if (!items.length) return false;
  state.busy = true;
  try {
    const data = await sendJSON('/api/admin/artwork-drafts:batch', 'POST', {items});
    const results = data.results || [];
    for (const card of attempted) {
      const result = results.find(item => (card.id && (item.id === card.id || item.artwork_id === card.id)) || (card.clientId && item.client_id === card.clientId));
      if (!result || result.success === false || result.ok === false) { showResultErrors(card, result || {error: 'No result was returned for this card.'}); continue; }
      if (result.artwork) {
        const updated = normalizeCard(result.artwork);
        clearCopilotRequestIds(card);
        Object.assign(card, updated, {clientId: card.clientId || updated.clientId});
      } else {
        clearCopilotRequestIds(card);
        card.id = result.id || result.artwork_id || card.id;
        card.stableId = result.stable_id || card.stableId;
        card.version = result.version ?? result.revision_version ?? card.version + 1;
        card.state = result.state || card.state;
        card.copilot = {
          assessment: null,
          suggestion: null,
          priceGuidance: null,
          priceFloor: '',
          requestIds: {copy: null, compliance: null},
          message: '',
          busy: false,
          reviewNote: '',
          escalationStage: 'seller_clarification',
          escalationOutcome: 'requested',
          escalationReviewerRole: '',
          escalationNote: '',
          escalations: [],
        };
      }
      const savedDraft = serializeCard(card);
      savedDraft.configurations = savedDraft.configurations.map(normalizeConfiguration);
      card.draft = savedDraft;
      card.dirty = false; card.saveState = 'saved'; card.fieldErrors = {};
    }
    const successes = attempted.filter(card => !card.dirty).length;
    const failures = attempted.length - successes;
    announce(`${successes} draft${successes === 1 ? '' : 's'} saved${failures ? `; ${failures} failed and kept their inputs` : ''}.`, failures > 0);
  } catch (error) {
    for (const card of attempted) if (card.saveState === 'saving') showResultErrors(card, {error: error.message});
    announce('Save failed. Every unsaved card and photo selection remains in the workspace.', true);
  } finally { state.busy = false; cacheCurrent(); renderCards(); }
  return attempted.every(card => !card.dirty);
}

async function previewCard(card) {
  try {
    const draft = serializeCard(card);
    const data = await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id || 'unsaved')}/preview`, 'POST', {client_id: card.clientId, draft});
    const preview = data.preview || draft;
    const content = $('#preview-content'); replace(content);
    content.append(el('h3', preview.title || 'Untitled artwork'), el('p', preview.description || 'No description yet.'));
    content.append(el('p', preview.category || 'No category'), el('p', preview.base_price_cents === null ? 'Price not set' : `Base price: ${money(preview.base_price_cents)}`));
    if (preview.width_eighths || preview.height_eighths) content.append(el('p', `Dimensions: ${formatEighths(preview.width_eighths) || 'unknown'} × ${formatEighths(preview.height_eighths) || 'unknown'}`));
    const images = el('div', null, {class: 'preview-images'});
    for (const photo of preview.photos || []) {
      const image = el('img', null, {alt: photo.alt || preview.title || 'Artwork photo'});
      const path = safeAdminMedia(photo.preview_url || `/api/admin/media/${photo.asset_id}/display`);
      if (path) void privateImage(image, path); else if (/^\/art-00[1-9]-[1-4]\.jpg$/.test(photo.legacy_path || '')) image.src = photo.legacy_path;
      images.append(image);
    }
    content.append(images);
    $('#preview-dialog').showModal();
  } catch (error) { card.fieldErrors = error.fieldErrors || {preview: error.message}; renderCards(); announce(error.message, true); }
}

async function publishCard(card) {
  if (!card.id || card.dirty) if (!(await saveCards([card]))) return;
  try {
    const data = await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/publish`, 'POST', {expected_version: card.version, inventory_version: card.inventoryVersion});
    announce(data.message || `${card.draft.title || 'Artwork'} published.`);
    await loadArtworks({force: true});
  } catch (error) {
    card.fieldErrors = error.fieldErrors || {publish: error.message}; renderCards(); announce(error.message, true);
  }
}

async function archiveCard(card) {
  const label = card.state === 'draft' ? 'archive this private draft' : 'remove this artwork from the public store';
  if (!confirm(`Recoverably ${label}? Revisions, photos, inventory history, and orders will be retained.`)) return;
  try {
    await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/archive`, 'POST', {expected_version: card.version});
    announce('Artwork archived. It is absent from the store and can be restored as a private draft.');
    await loadArtworks({force: true});
  } catch (error) { announce(error.message, true); }
}

async function restoreCard(card) {
  try {
    await sendJSON(`/api/admin/artworks/${encodeURIComponent(card.id)}/restore`, 'POST', {expected_version: card.version});
    announce('Artwork restored as a private draft. Publish explicitly to return it to the store.');
    await loadArtworks({force: true});
  } catch (error) { announce(error.message, true); }
}

function guardNavigation() {
  if (!currentDirtyCards().length) return true;
  cacheCurrent();
  return confirm('This page has unsaved artwork changes. They will remain in this browser workspace, but are not saved to the store. Continue?');
}

function addArtwork() {
  if (state.cards.length >= PAGE_SIZE) {
    if (!guardNavigation()) return;
    cacheCurrent(); state.page = Math.max(state.page + 1, state.totalPages + 1);
    state.cards = state.cache.get(viewKey()) || [];
  }
  const card = normalizeCard({__new: true, client_id: uuid(), draft: emptyDraft(), state: 'draft'});
  state.cards.push(card); cacheCurrent(); renderCards();
  requestAnimationFrame(() => document.querySelector(`[data-card-key="${CSS.escape(cardKey(card))}"] input`)?.focus());
}

function storeOrderReviewNavigationBlocked() {
  return Boolean(storeOrderReviewLoading || storeOrderReview?.busy || storeOrderReview?.locked);
}

function renderStoreOrderReview() {
  if (!storeOrderReview) return;
  const review = storeOrderReview;
  const list = $('#store-order-review-list');
  replace(list);
  for (const item of review.preview) {
    const row = el('li', null, {class: 'store-order-review-item', dataset: {moved: String(item.moved)}});
    row.append(
      el('span', item.position, {class: 'store-order-review-position', 'aria-hidden': 'true'}),
      el('span', item.title, {class: 'store-order-review-title'}),
      el('p', item.moved ? `Was ${item.originalPosition}` : 'Unchanged', {class: 'store-order-review-change'}),
    );
    list.append(row);
  }
  const manifest = review.manifest;
  const unpositioned = manifest.unpositionedCount
    ? ` · ${manifest.unpositionedCount} private or archived record${manifest.unpositionedCount === 1 ? '' : 's'} outside this rank`
    : '';
  $('#store-order-review-meta').textContent = `${manifest.items.length} ranked artwork${manifest.items.length === 1 ? '' : 's'} · order version ${manifest.orderVersion}${unpositioned}`;
  $('#store-order-review-safety').textContent = review.synthetic
    ? 'PRIVATE REVIEW · SYNTHETIC DATA · NO LIVE ACTIONS'
    : 'PRIVATE REVIEW · COMPLETE MANIFEST · NO PUBLICATION';

  const confirm = $('#store-order-review-confirm');
  const authorityDenied = manifest.canSave !== true || review.synthetic;
  confirm.disabled = authorityDenied || review.conflict || review.busy || review.locked;
  if (confirm.disabled) confirm.checked = false;
  const ready = createStoreOrderSaveReview({manifest, moves: review.moves, confirmed: confirm.checked});
  $('#store-order-review-submit').disabled = review.busy || review.locked || review.conflict || !ready.valid;
  $('#store-order-review-submit').textContent = review.busy ? 'Saving…' : 'Save staged order';
  $('#store-order-review-discard').disabled = review.busy || review.locked;
  $('#store-order-review-cancel').disabled = review.busy || review.locked;
  $('#store-order-review-close').disabled = review.busy || review.locked;
  $('#store-order-review-rebase').hidden = review.synthetic || !review.conflict;
  $('#store-order-review-rebase').disabled = review.busy || review.locked;

  const status = $('#store-order-review-status');
  let message = review.status;
  let isError = review.statusError === true;
  if (!message && review.synthetic) message = 'Synthetic preview only. Saving is disabled and no request will be sent.';
  else if (!message && review.conflict) {
    message = 'The global order changed after these moves were staged. Rebase explicitly or discard the staged moves.';
    isError = true;
  } else if (!message && authorityDenied) {
    message = 'Review is available, but saving is denied until the server grants the exact legacy-order capability.';
    isError = true;
  } else if (!message) message = 'Review every row and confirm the complete global sequence before saving.';
  status.textContent = message;
  status.className = isError ? 'message error' : 'message notice';
}

function closeStoreOrderReview({restoreFocus = true, force = false} = {}) {
  if (!storeOrderReview) return true;
  if (!force && storeOrderReviewNavigationBlocked()) return false;
  const dialog = $('#store-order-review-dialog');
  if (dialog.open) dialog.close();
  const invoker = storeOrderReviewInvoker;
  storeOrderReview = null;
  storeOrderReviewInvoker = null;
  $('#store-order-review-confirm').checked = false;
  replace($('#store-order-review-list'));
  $('#store-order-review-status').textContent = '';
  if (restoreFocus) invoker?.focus();
  return true;
}

function discardStagedStoreOrder() {
  if (storeOrderReviewLoading || storeOrderReviewNavigationBlocked()) return;
  if (storeOrderReview?.synthetic) {
    closeStoreOrderReview();
    announce('Synthetic order preview closed. No live staged moves changed.');
    return;
  }
  if (!state.stagedMoves.size) return;
  state.stagedMoves.clear();
  closeStoreOrderReview({force: true});
  renderStagedMoves();
  announce('Staged display-order moves discarded. Nothing was saved or published.');
}

function openSyntheticStoreOrderReview(invoker = document.activeElement) {
  if (storeOrderReviewNavigationBlocked()) return;
  const fixture = deterministicStoreOrderReviewFixture();
  const preview = applyStoreOrderMoves(fixture.manifest, fixture.moves);
  if (!preview) return;
  storeOrderReviewInvoker = invoker;
  storeOrderReview = {
    manifest: fixture.manifest,
    moves: fixture.moves,
    preview,
    synthetic: true,
    conflict: false,
    busy: false,
    locked: false,
    status: '',
    statusError: false,
  };
  $('#store-order-review-confirm').checked = false;
  renderStoreOrderReview();
  $('#store-order-review-dialog').showModal();
  $('#store-order-review-close').focus();
}

async function loadCompleteStoreOrderManifest() {
  const normalizedPages = [];
  let pages = 1;
  let expectedVersion = null;
  for (let page = 1; page <= pages; page += 1) {
    const data = await api(`/api/admin/artworks?page=${page}&q=&status=all`);
    const normalized = normalizeStoreOrderManifestPage(data, page, expectedVersion);
    if (!normalized) throw new Error('COMPLETE_STORE_ORDER_MANIFEST_INVALID');
    if (page === 1) {
      pages = normalized.pages;
      expectedVersion = normalized.orderVersion;
    }
    normalizedPages.push(normalized);
  }
  const manifest = mergeStoreOrderManifestPages(normalizedPages);
  if (!manifest) throw new Error('COMPLETE_STORE_ORDER_MANIFEST_INVALID');
  return manifest;
}

async function openStoreOrderReview(invoker = document.activeElement) {
  if (!state.stagedMoves.size || storeOrderReviewLoading || storeOrderReviewNavigationBlocked()) return;
  storeOrderReviewLoading = true;
  storeOrderReviewInvoker = invoker;
  renderStagedMoves();
  announce('Loading the complete unfiltered display order for review.');
  try {
    const manifest = await loadCompleteStoreOrderManifest();
    if (!state.stagedMoves.size) {
      storeOrderReviewInvoker = null;
      announce('No staged display-order moves remain to review.');
      return;
    }
    const moves = [...state.stagedMoves.values()].map((move) => Object.freeze({...move}));
    const preview = applyStoreOrderMoves(manifest, moves);
    if (!preview) throw new Error('COMPLETE_STORE_ORDER_PREVIEW_INVALID');
    storeOrderReview = {
      manifest,
      moves: Object.freeze(moves),
      preview,
      synthetic: false,
      conflict: moves.some((move) => move.expected_version !== manifest.orderVersion),
      busy: false,
      locked: false,
      status: '',
      statusError: false,
    };
    $('#store-order-review-confirm').checked = false;
    renderStoreOrderReview();
    $('#store-order-review-dialog').showModal();
    $('#store-order-review-close').focus();
  } catch (error) {
    storeOrderReview = null;
    storeOrderReviewInvoker = null;
    if (error?.status === 401 || error?.status === 403) {
      state.stagedMoves.clear();
      announce('Display-order review is not authorized. Protected staged data was cleared.', true);
    } else {
      announce('The complete display order could not be verified. Nothing was saved; staged moves remain available.', true);
    }
  } finally {
    storeOrderReviewLoading = false;
    renderStagedMoves();
  }
}

async function rebaseStoreOrderReview() {
  const current = storeOrderReview;
  if (!current || current.synthetic || !current.conflict || current.busy || current.locked) return;
  current.busy = true;
  current.status = 'Reloading the complete current order before an explicit rebase…';
  current.statusError = false;
  renderStoreOrderReview();
  try {
    const manifest = await loadCompleteStoreOrderManifest();
    const rebasedMoves = [...state.stagedMoves.values()].map((move) => {
      const item = manifest.items.find((candidate) => candidate.id === move.artwork_id);
      if (!item || move.to_position > manifest.items.length) throw new Error('STAGED_ARTWORK_NOT_IN_CURRENT_ORDER');
      return Object.freeze({...move, from_position: item.position, expected_version: manifest.orderVersion});
    });
    const preview = applyStoreOrderMoves(manifest, rebasedMoves);
    if (!preview) throw new Error('COMPLETE_STORE_ORDER_PREVIEW_INVALID');
    state.stagedMoves = new Map(rebasedMoves.map((move) => [move.artwork_id, move]));
    storeOrderReview = {
      manifest,
      moves: Object.freeze(rebasedMoves),
      preview,
      synthetic: false,
      conflict: false,
      busy: false,
      locked: false,
      status: 'Staged moves were explicitly rebased on the complete current order. Review every row again.',
      statusError: false,
    };
    $('#store-order-review-confirm').checked = false;
    renderStagedMoves();
    renderStoreOrderReview();
  } catch (error) {
    if (storeOrderReview !== current) return;
    current.busy = false;
    current.status = error?.status === 401 || error?.status === 403
      ? 'Rebase is not authorized. Close this review and sign in again.'
      : 'The complete current order could not be verified. The original staged moves remain unchanged.';
    current.statusError = true;
    renderStoreOrderReview();
  }
}

async function saveStoreOrder() {
  const review = storeOrderReview;
  if (!review || review.synthetic || review.busy || review.locked) return;
  const prepared = createStoreOrderSaveReview({
    manifest: review.manifest,
    moves: review.moves,
    confirmed: $('#store-order-review-confirm').checked,
  });
  if (!prepared.valid) {
    review.status = prepared.message;
    review.statusError = true;
    renderStoreOrderReview();
    return;
  }
  review.busy = true;
  review.status = 'Saving this exact version-pinned set of display-order moves…';
  review.statusError = false;
  renderStoreOrderReview();
  try {
    const data = await sendJSON('/api/admin/store-order', 'POST', prepared.body);
    if (Number.isSafeInteger(data?.order_version) && data.order_version >= 0) state.orderVersion = data.order_version;
    state.stagedMoves.clear();
    review.busy = false;
    closeStoreOrderReview({force: true});
    renderStagedMoves();
    announce('Store display order saved. No draft content or product publication changed.');
    await loadArtworks({force: true});
  } catch (error) {
    if (storeOrderReview !== review) return;
    review.busy = false;
    const disposition = storeOrderResultDisposition(error?.status);
    $('#store-order-review-confirm').checked = false;
    if (disposition.mode === 'unauthorized') {
      state.stagedMoves.clear();
      closeStoreOrderReview({force: true});
      renderStagedMoves();
      announce('Display-order save is not authorized. Protected staged data was cleared.', true);
      return;
    }
    if (disposition.mode === 'conflict') {
      review.conflict = true;
      review.status = 'The server rejected the stale order version. Nothing was saved; rebase explicitly on the current complete order.';
      review.statusError = true;
    } else if (disposition.mode === 'rejected') {
      review.status = 'The server did not accept this staged order. Nothing was confirmed; review or discard the local moves.';
      review.statusError = true;
    } else {
      review.locked = true;
      review.status = 'The save outcome could not be confirmed. Do not retry: this review is locked until the page is reloaded and server state is checked.';
      review.statusError = true;
    }
    renderStoreOrderReview();
  }
}

function normalizeSettings(data) {
  const settings = data.settings || data;
  state.settingsVersion = data.version ?? settings.version ?? 0;
  state.packingProfiles = (data.packing_profiles || settings.packing_profiles || []).map(profile => ({...profile, id: profile.id || uuid()}));
  state.settings = {
    shipping_origin: settings.shipping_origin || {}, destinations: settings.destinations || [], shipping_services: settings.shipping_services || [],
    handling_amount_cents: settings.handling_amount_cents ?? null, handling_scope: settings.handling_scope || '', fulfillment_methods: settings.fulfillment_methods || [],
    tax_status: settings.tax_status || 'unconfigured', payment_status: settings.payment_status || 'Not connected', payment_mode: settings.payment_mode || 'Disabled',
    shipping_status: settings.shipping_status || 'Not configured', readiness: data.readiness || settings.readiness || {},
  };
}

function renderPackingProfiles() {
  const container = $('#packing-profiles'); replace(container);
  for (const profile of state.packingProfiles) {
    const row = el('div', null, {class: 'packing-profile'});
    const fields = [
      ['label', 'Profile label', 'text'], ['length', 'Packed length', 'number'], ['width', 'Packed width', 'number'],
      ['height', 'Packed height', 'number'], ['weight', 'Packed weight', 'number'],
    ];
    for (const [name, label, type] of fields) {
      const input = el('input', null, {type, value: profile[name] ?? '', min: type === 'number' ? '0.001' : undefined, step: type === 'number' ? 'any' : undefined});
      input.addEventListener('input', () => { profile[name] = input.value; $('#settings-save-state').textContent = 'Unsaved'; $('#settings-save-state').dataset.state = 'unsaved'; });
      row.append(inputLabel(label, input));
    }
    const units = el('select');
    units.append(el('option', 'in / lb', {value: 'in_lb', selected: profile.units === 'in_lb'}), el('option', 'cm / kg', {value: 'cm_kg', selected: profile.units === 'cm_kg'}));
    units.addEventListener('change', () => { profile.units = units.value; $('#settings-save-state').textContent = 'Unsaved'; $('#settings-save-state').dataset.state = 'unsaved'; });
    row.append(inputLabel('Units', units));
    const remove = el('button', 'Remove', {type: 'button', class: 'danger'}); remove.addEventListener('click', () => { state.packingProfiles = state.packingProfiles.filter(item => item !== profile); renderPackingProfiles(); }); row.append(remove);
    container.append(row);
  }
}

function renderSettings() {
  const form = $('#settings-form'), settings = state.settings;
  if (!settings) return;
  const origin = settings.shipping_origin;
  for (const [name, key] of Object.entries({origin_line1: 'line1', origin_line2: 'line2', origin_city: 'city', origin_region: 'region', origin_postal: 'postal_code', origin_country: 'country_code'})) form.elements[name].value = origin[key] || '';
  form.elements.destinations.value = settings.destinations.map(value => typeof value === 'string' ? value : `${value.code || ''}${value.label ? ` | ${value.label}` : ''}`).join('\n');
  form.elements.shipping_services.value = settings.shipping_services.map(value => typeof value === 'string' ? value : `${value.id || ''}${value.label ? ` | ${value.label}` : ''}`).join('\n');
  form.elements.handling_amount.value = formatPriceInput(settings.handling_amount_cents); form.elements.handling_scope.value = settings.handling_scope;
  form.elements.fulfillment_shipping.checked = settings.fulfillment_methods.includes('shipping'); form.elements.fulfillment_pickup.checked = settings.fulfillment_methods.includes('pickup');
  form.elements.tax_status.value = settings.tax_status; form.elements.payment_status.value = settings.payment_status; form.elements.payment_mode.value = settings.payment_mode; form.elements.shipping_status.value = settings.shipping_status;
  const readiness = $('#settings-readiness'); replace(readiness);
  const missing = settings.readiness.missing || [];
  readiness.append(el('strong', missing.length ? 'Store setup is incomplete' : 'Configured store settings are ready'));
  if (missing.length) { const list = el('ul'); for (const item of missing) list.append(el('li', item)); readiness.append(list); }
  else readiness.append(el('p', 'Item readiness is still checked separately for each artwork.'));
  renderPackingProfiles();
}

async function loadSettings() {
  try { normalizeSettings(await api('/api/admin/settings')); renderSettings(); renderCards(); }
  catch (error) { announce(`Settings unavailable: ${error.message}`, true); }
}

function parseLines(value) {
  return value.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => { const [id, label] = line.split('|').map(part => part.trim()); return label ? {id, label} : id; });
}

async function saveSettings(event) {
  event.preventDefault(); const form = event.currentTarget;
  $('#settings-save-state').textContent = 'Saving'; $('#settings-save-state').dataset.state = 'saving';
  try {
    const handling = parsePriceCents(form.elements.handling_amount.value);
    const payload = {
      expected_version: state.settingsVersion,
      settings: {
        shipping_origin: {line1: form.elements.origin_line1.value.trim() || null, line2: form.elements.origin_line2.value.trim() || null, city: form.elements.origin_city.value.trim() || null, region: form.elements.origin_region.value.trim() || null, postal_code: form.elements.origin_postal.value.trim() || null, country_code: form.elements.origin_country.value.trim().toUpperCase() || null},
        destinations: parseLines(form.elements.destinations.value), shipping_services: parseLines(form.elements.shipping_services.value),
        handling_amount_cents: handling, handling_scope: form.elements.handling_scope.value || null,
        fulfillment_methods: [form.elements.fulfillment_shipping.checked ? 'shipping' : null, form.elements.fulfillment_pickup.checked ? 'pickup' : null].filter(Boolean),
        tax_status: form.elements.tax_status.value,
      },
      packing_profiles: state.packingProfiles.map(profile => ({...profile, length: profile.length === '' ? null : Number(profile.length), width: profile.width === '' ? null : Number(profile.width), height: profile.height === '' ? null : Number(profile.height), weight: profile.weight === '' ? null : Number(profile.weight), units: profile.units || 'in_lb'})),
    };
    normalizeSettings(await sendJSON('/api/admin/settings', 'PUT', payload)); renderSettings(); renderCards();
    $('#settings-save-state').textContent = 'Saved'; $('#settings-save-state').dataset.state = 'saved'; announce('Store settings saved.');
  } catch (error) { $('#settings-save-state').textContent = 'Save failed'; $('#settings-save-state').dataset.state = 'failed'; announce(error.message, true); }
}

function orderReviewFact(label, value) {
  const fact = el('div', null, {class: 'order-review-fact'});
  fact.append(el('dt', label), el('dd', value));
  return fact;
}

function exceptionSourceLabel(source) {
  if (source === 'fixture') return 'Deterministic UI fixture';
  if (source === 'recorded') return 'Recorded state';
  return 'No connected record';
}

function closeOrderReview() {
  const dialog = $('#order-review-dialog');
  if (dialog.open) dialog.close();
}

function openOrderReview(order, invoker) {
  const model = normalizeOrderReview(order);
  activeOrderReview = model;
  orderReviewInvoker = invoker;
  $('#order-review-title').textContent = `Order ${model.orderNumber}`;
  $('#order-review-summary').textContent = model.fixture
    ? 'Synthetic order fixture. Review fulfillment, payment state and ordered configurations without any live action.'
    : 'Review fulfillment, payment state and ordered configurations within authorized access.';
  replace($('#order-review-facts'),
    orderReviewFact('Order', model.orderNumber),
    orderReviewFact('Order status', model.fulfillmentStatus),
    orderReviewFact('Payment state', model.paymentStatus),
    orderReviewFact('Total', model.totalCents === null ? 'Quote unresolved' : money(model.totalCents)),
    orderReviewFact('Customer information', model.customerSummary),
    orderReviewFact('Shipping', model.shippingSummary));

  const lines = $('#order-review-lines');
  replace(lines);
  if (!model.lines.length) lines.append(el('li', 'No ordered configurations were returned.'));
  for (const line of model.lines) {
    const quantity = line.quantity === null ? 'quantity not recorded' : `× ${line.quantity}`;
    lines.append(el('li', `${line.title} · ${line.configuration} · ${quantity}`));
  }

  const source = $('#order-review-source');
  source.textContent = exceptionSourceLabel(model.exception.source);
  source.dataset.source = model.exception.source;
  replace($('#order-review-exception-facts'),
    orderReviewFact('Reason', model.exception.reason),
    orderReviewFact('Requested action', model.exception.requestedAction),
    orderReviewFact('Amount', model.exception.amountCents === null
      ? 'No actual refund calculated'
      : `${money(model.exception.amountCents)} review amount · no refund executed`),
    orderReviewFact('Evidence and notes', model.exception.evidence),
    orderReviewFact('Approval', model.exception.approval));

  const form = $('#order-review-intent-form');
  form.reset();
  form.elements.intent_type.value = localIntentKindForException(model.exception.kind);
  const retained = localOrderReviewIntents.get(model.id);
  const status = $('#order-review-intent-status');
  status.className = 'message';
  status.textContent = '';
  if (retained) {
    form.elements.intent_type.value = retained.kind;
    form.elements.intent_note.value = retained.note;
    form.elements.intent_confirm.checked = true;
    status.className = 'message notice order-review-intent-recorded';
    status.textContent = 'A local review intent is retained only in this browser view. Nothing was sent or executed.';
  }
  $('#order-review-dialog').showModal();
}

function renderFulfillmentControls(order) {
  const details = el('details', null, {class: 'order-fulfillment'});
  details.append(el('summary', order.ui_fixture === true ? 'Fixture fulfillment state' : 'Fulfillment controls'));
  if (order.ui_fixture === true) {
    details.append(el('p', 'Deterministic UI fixture. Fulfillment controls are disabled and no request can be sent.', {class: 'help'}));
    return details;
  }
  const orderId = typeof order.id === 'string' ? order.id : '';
  const status = el('select', null, {'aria-label': `Fulfillment status for ${order.order_number || orderId || 'order'}`});
  for (const [value, label] of [['unfulfilled', 'Unfulfilled'], ['processing', 'Processing'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']]) {
    status.append(el('option', label, {value, selected: (order.fulfillment_status || 'unfulfilled') === value}));
  }
  const tracking = el('input', null, {type: 'text', value: order.tracking || order.tracking_reference || '', placeholder: 'Tracking number or URL'});
  const save = el('button', 'Save fulfillment', {type: 'button', class: 'secondary', disabled: !orderId});
  save.addEventListener('click', async () => {
    try {
      await sendJSON(`/api/admin/orders/${encodeURIComponent(orderId)}/tracking`, 'POST', {fulfillment_status: status.value, tracking_reference: tracking.value.trim() || null});
      announce('Fulfillment saved.');
      await loadOrders();
    } catch (error) {
      announce(error.message, true);
    }
  });
  const row = el('div', null, {class: 'tracking-row'});
  row.append(inputLabel('Fulfillment status', status), inputLabel('Tracking', tracking), save);
  details.append(row);
  return details;
}

function renderOrders(data, {fixtureMode = false} = {}) {
  const source = data && typeof data === 'object' ? data : {};
  const candidates = source.items || source.orders || [];
  const orders = Array.isArray(candidates) ? candidates : [];
  const container = $('#orders-list');
  replace(container);

  if (!orders.length) {
    const empty = el('section', null, {class: 'order-fixture-empty'});
    empty.append(
      el('h2', 'No orders have been created.'),
      el('p', 'You can preview deterministic, synthetic records to verify the order-detail and exception-review interface. They are not customer records and cannot execute actions.', {class: 'help'}));
    const preview = el('button', 'Preview deterministic UI fixtures', {type: 'button', class: 'secondary'});
    preview.addEventListener('click', () => renderOrders({
      items: deterministicOrderReviewFixtures(),
      pagination: {page: 1, total_pages: 1, total: 3},
    }, {fixtureMode: true}));
    empty.append(preview);
    container.append(empty);
  }

  for (const order of orders) {
    const model = normalizeOrderReview(order);
    const card = el('article', null, {class: 'order-card'});
    const open = el('button', null, {
      type: 'button',
      class: 'order-open',
      'aria-label': `Open order ${model.orderNumber}`,
    });
    const primary = el('span', null, {class: 'order-open-primary'});
    primary.append(el('span', model.orderNumber, {class: 'order-open-title'}));
    if (model.fixture) primary.append(el('span', 'Synthetic data · no live actions', {class: 'fixture-badge'}));
    else primary.append(el('span', 'Open dedicated order review', {class: 'order-open-subtitle'}));
    open.append(
      primary,
      el('span', `Payment\n${model.paymentStatus}`, {class: 'order-open-meta'}),
      el('span', `Fulfillment\n${model.fulfillmentStatus}`, {class: 'order-open-meta'}),
      el('span', `Total\n${model.totalCents === null ? 'Quote unresolved' : money(model.totalCents)}`, {class: 'order-open-meta'}));
    open.addEventListener('click', () => openOrderReview(order, open));
    card.append(open, renderFulfillmentControls(order));
    container.append(card);
  }

  const pagination = source.pagination || source;
  state.ordersPage = fixtureMode ? 1 : pagination.page || state.ordersPage;
  state.ordersTotalPages = fixtureMode ? 1 : pagination.total_pages || 1;
  const total = Number.isSafeInteger(pagination.total) ? pagination.total : orders.length;
  $('#orders-summary').textContent = fixtureMode
    ? `${orders.length} deterministic UI fixtures · not customer records`
    : total ? `Page ${state.ordersPage} of ${state.ordersTotalPages} · ${total} orders` : 'No orders';
  $('#previous-orders').disabled = fixtureMode || state.ordersPage <= 1;
  $('#next-orders').disabled = fixtureMode || state.ordersPage >= state.ordersTotalPages;
}

async function loadOrders() {
  try { renderOrders(await api(`/api/admin/orders?page=${state.ordersPage}`)); }
  catch (error) { announce(`Orders unavailable: ${error.message}`, true); }
  await loadReturnReviews();
  await loadSupportCases();
  await loadStaffOrders();
}

function renderReturnReviews(data) {
  const source = data && typeof data === 'object' ? data : {};
  const items = Array.isArray(source.items) ? source.items : [];
  const list = $('#return-review-queue-list');
  const status = $('#return-review-queue-status');
  replace(list);
  if (source.live_refund_executed === true || source.live_email_sent === true) {
    status.textContent = 'Return reviews are unavailable because a live side effect was claimed.';
    return;
  }
  if (!items.length) {
    status.textContent = 'No Catholic return reviews are recorded. Live refund no. Live email no.';
    return;
  }
  status.textContent = `${items.length} Catholic return review${items.length === 1 ? '' : 's'} · human review only · live refund no`;
  for (const item of items) {
    const row = el('li', null, {class: 'return-review-queue-item'});
    const pending = item.pending_not_paid === true ? 'Payment pending — not paid' : item.financial_state || 'Payment unknown';
    row.append(
      el('p', `${item.order_reference || 'Unknown order'} · ${item.resolution || 'REVIEW'} · ${item.state || 'UNKNOWN'}`),
      el('p', `${pending}. ${item.fulfillment_state || 'Fulfillment unknown'}. Live refund no.`, {class: 'help'}),
      el('p', item.details || '', {class: 'help'})
    );
    if (!['APPROVED', 'DECLINED', 'CANCELLED'].includes(String(item.state || ''))) {
      const actions = el('div', null, {class: 'return-review-queue-actions'});
      for (const [decision, label] of [
        ['UNDER_REVIEW', 'Mark under review'],
        ['NEEDS_INFORMATION', 'Needs information'],
        ['APPROVED', 'Record approval'],
        ['DECLINED', 'Record decline']
      ]) {
        const button = el('button', label, {type: 'button', class: 'secondary'});
        button.addEventListener('click', () => void decideReturnReview(item.review_id, decision, button));
        actions.append(button);
      }
      row.append(actions);
    }
    list.append(row);
  }
}

async function loadReturnReviews() {
  const status = $('#return-review-queue-status');
  if (!status) return;
  try {
    renderReturnReviews(await api('/api/admin/commerce/return-reviews'));
  } catch (error) {
    status.textContent = `Return reviews unavailable: ${error.message}`;
  }
}

async function decideReturnReview(reviewId, decision, button) {
  if (button) button.disabled = true;
  try {
    await sendJSON('/api/admin/commerce/return-reviews/decide', 'POST', {
      request_id: uuid(),
      review_id: reviewId,
      decision,
      decision_note: 'Human review recorded. No refund executed.'
    });
    announce('Return review decision recorded. No refund was executed.');
    await loadReturnReviews();
  } catch (error) {
    announce(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
}

function renderSupportCases(data) {
  const source = data && typeof data === 'object' ? data : {};
  const items = Array.isArray(source.items) ? source.items : [];
  const list = $('#support-case-queue-list');
  const status = $('#support-case-queue-status');
  if (!list || !status) return;
  replace(list);
  if (source.live_refund_executed === true || source.live_email_sent === true) {
    status.textContent = 'Support cases are unavailable because a live side effect was claimed.';
    return;
  }
  if (!items.length) {
    status.textContent = 'No Catholic support cases are recorded. Live email no. Live refund no.';
    return;
  }
  status.textContent = `${items.length} Catholic support case${items.length === 1 ? '' : 's'} · in-app only · live email no`;
  for (const item of items) {
    const row = el('li', null, {class: 'return-review-queue-item'});
    const pending = item.pending_not_paid === true ? 'Payment pending — not paid' : item.financial_state || 'Payment unknown';
    row.append(
      el('p', `${item.order_ref || 'Unknown order'} · ${item.status || 'UNKNOWN'} · ${item.subject_summary || 'Support'}`),
      el('p', `${pending}. ${item.fulfillment_state || 'Fulfillment unknown'}. Live email no.`, {class: 'help'})
    );
    if (!['RESOLVED', 'CLOSED'].includes(String(item.status || ''))) {
      const actions = el('div', null, {class: 'return-review-queue-actions'});
      const reply = el('button', 'Record in-app reply', {type: 'button', class: 'secondary'});
      reply.addEventListener('click', () => void replySupportCase(item.case_id, reply));
      const resolve = el('button', 'Record resolved', {type: 'button', class: 'secondary'});
      resolve.addEventListener('click', () => void resolveSupportCase(item.case_id, resolve));
      actions.append(reply, resolve);
      row.append(actions);
    }
    list.append(row);
  }
}

async function loadSupportCases() {
  const status = $('#support-case-queue-status');
  if (!status) return;
  try {
    renderSupportCases(await api('/api/admin/commerce/support-cases'));
  } catch (error) {
    status.textContent = `Support cases unavailable: ${error.message}`;
  }
}

async function replySupportCase(caseId, button) {
  if (button) button.disabled = true;
  try {
    await sendJSON('/api/admin/commerce/support-cases/messages', 'POST', {
      request_id: uuid(),
      case_id: caseId,
      author_role: 'STAFF',
      body_summary: 'Staff reply recorded in-app. No email was sent.'
    });
    announce('Support reply recorded. No email was sent.');
    await loadSupportCases();
  } catch (error) {
    announce(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
}

function renderStaffOrders(data) {
  const source = data && typeof data === 'object' ? data : {};
  const items = Array.isArray(source.items) ? source.items : [];
  const list = $('#staff-order-queue-list');
  const status = $('#staff-order-queue-status');
  if (!list || !status) return;
  replace(list);
  if (source.live_refund_executed === true || source.live_email_sent === true || source.storefront_moved === true) {
    status.textContent = 'Staff orders are unavailable because a live side effect or storefront move was claimed.';
    return;
  }
  if (source.hebrew_orders_invented === true) {
    status.textContent = 'Hebrew/Jewish staff orders are not invented.';
    return;
  }
  if (!items.length) {
    status.textContent = 'No Catholic staff orders are recorded. Storefront origin is immutable. Live refund no. Live email no.';
    return;
  }
  status.textContent = `${items.length} Catholic staff order${items.length === 1 ? '' : 's'} · origin immutable · live refund no`;
  for (const item of items) {
    const row = el('li', null, {class: 'return-review-queue-item'});
    const pending = item.pending_not_paid === true ? 'Payment pending — not paid' : item.financial_state || 'Payment unknown';
    row.append(
      el('p', `${item.order_reference || 'Unknown order'} · ${item.storefront_key || 'UNKNOWN'} · ${item.fulfillment_state || 'UNKNOWN'}`),
      el('p', `${pending}. Version ${item.version || '?'}. Live refund no.`, {class: 'help'})
    );
    const actions = el('div', null, {class: 'return-review-queue-actions'});
    const ship = el('button', 'Record shipped', {type: 'button', class: 'secondary'});
    ship.addEventListener('click', () => void updateStaffFulfillment(item, 'SHIPPED', ship));
    const hold = el('button', 'Record on hold', {type: 'button', class: 'secondary'});
    hold.addEventListener('click', () => void updateStaffFulfillment(item, 'ON_HOLD', hold));
    actions.append(ship, hold);
    row.append(actions);
    list.append(row);
  }
}

async function loadStaffOrders() {
  const status = $('#staff-order-queue-status');
  if (!status) return;
  const storefront = $('#staff-order-storefront')?.value || 'CATHOLIC_CHRISTIAN';
  try {
    renderStaffOrders(await api(`/api/admin/commerce/staff-orders?storefront_key=${encodeURIComponent(storefront)}`));
  } catch (error) {
    status.textContent = `Staff orders unavailable: ${error.message}`;
  }
}

async function updateStaffFulfillment(item, fulfillmentState, button) {
  if (button) button.disabled = true;
  try {
    await sendJSON('/api/admin/commerce/staff-orders/fulfillment', 'POST', {
      request_id: uuid(),
      order_ref: item.order_reference,
      expected_version: item.version,
      fulfillment_state: fulfillmentState,
      staff_role: 'OPERATIONS',
      note: 'Fulfillment recorded in staff admin. No refund or email executed.'
    });
    announce('Fulfillment recorded. Storefront origin was not moved. No refund was executed.');
    await loadStaffOrders();
  } catch (error) {
    announce(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
}

async function exportStaffOrders() {
  try {
    const payload = await sendJSON('/api/admin/commerce/staff-orders/export', 'POST', {
      request_id: uuid(),
      storefront_key: 'CATHOLIC_CHRISTIAN'
    });
    announce(`Staff export recorded for ${payload.item_count || 0} Catholic order(s). Live email no.`);
    await loadStaffOrders();
  } catch (error) {
    announce(error.message, true);
  }
}

async function resolveSupportCase(caseId, button) {
  if (button) button.disabled = true;
  try {
    await sendJSON('/api/admin/commerce/support-cases/resolve', 'POST', {
      request_id: uuid(),
      case_id: caseId,
      resolution_note: 'Resolved in-app. No refund or email was executed.'
    });
    announce('Support case resolved. No refund was executed.');
    await loadSupportCases();
  } catch (error) {
    announce(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
}

function cardCanCreateMembership(card) {
  return artworkCanCreateMembershipDraft(card);
}

function membershipSlug(card) {
  const source = String(card?.stableId || '').normalize('NFKC').toLowerCase();
  const slug = source.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/g, '');
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : '';
}

function cardMembershipMedia(card) {
  return card.draft.photos.map((photo, index) => ({
    asset_id: photo.asset_id,
    alt: String(photo.alt || ''),
    locale: 'en',
    direction: 'ltr',
    position: index,
    is_primary: photo.is_main === true,
    display_url: safeAdminMedia(photo.preview_url) || safeAdminMedia(`/api/admin/media/${photo.asset_id}/display`)
  }));
}

function openStorefrontAuthoringCreate(card, storefrontSlug, invoker) {
  if (publicationNavigationBlocked()) return;
  if (!cardCanCreateMembership(card)) {
    announce('Publish and save the exact artwork revision with one to four ready images before creating a storefront membership draft.', true);
    return;
  }
  const media = cardMembershipMedia(card);
  openStorefrontAuthoring({
    action: 'CREATE',
    storefrontSlug,
    context: {artwork_id: card.id},
    draft: {
      storefront_slug: membershipSlug(card),
      public_title: card.draft.title || '',
      public_description: card.draft.description || '',
      taxonomy_label: card.draft.category || null,
      offered_for_sale: card.draft.offered_for_sale === true,
      locale: 'en',
      direction: 'ltr',
      media
    },
    availableMedia: media
  }, invoker);
}

function newStorefrontAuthoringRequestId() {
  return uuid();
}

function newStorefrontLifecycleRequestId() {
  return uuid();
}

const storefrontPreview = {slug: 'catholic-christian', page: 1};
const previewRequests = createPreviewRequestGuard();
const publicationAttempts = createPublicationAttemptManager(sendJSON);
const authoringAttempts = createMembershipAuthoringAttemptManager(sendJSON);
const seoAttempts = createMembershipSeoAttemptManager(sendJSON);
const lifecycleAttempts = createMembershipLifecycleAttemptManager(sendJSON);
const orderingAttempts = createStorefrontMembershipOrderingAttemptManager(sendJSON);
let storefrontCommand = null;
let storefrontAuthoring = null;
let storefrontSeo = null;
let storefrontLifecycle = null;
let storefrontOrdering = null;

function storefrontLabel(slug) {
  return slug === 'hebrew-jewish' ? 'Hebrew/Jewish storefront' : 'Catholic/Christian storefront';
}

function normalizeAuthoringMediaOptions(command) {
  return membershipAuthoringMediaOptions(command);
}

function normalizeSelectedAuthoringMedia() {
  if (!storefrontAuthoring) return [];
  const selected = storefrontAuthoring.mediaOptions
    .filter((item) => item.selected)
    .sort((left, right) => left.position - right.position || left.source_position - right.source_position);
  selected.forEach((item, index) => { item.position = index; });
  let primary = selected.filter((item) => item.is_primary);
  if (!primary.length && selected.length) selected[0].is_primary = true;
  else if (primary.length > 1) {
    const first = primary[0];
    for (const item of selected) item.is_primary = item === first;
  }
  for (const item of storefrontAuthoring.mediaOptions) if (!item.selected) item.is_primary = false;
  return selected;
}

function moveAuthoringMedia(item, direction) {
  const selected = normalizeSelectedAuthoringMedia();
  const index = selected.indexOf(item);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= selected.length) return;
  [selected[index].position, selected[target].position] = [selected[target].position, selected[index].position];
  renderStorefrontAuthoringMedia();
}

function renderStorefrontAuthoringMedia() {
  const container = $('#storefront-authoring-media');
  replace(container);
  if (!storefrontAuthoring) return;
  const selected = normalizeSelectedAuthoringMedia();
  const options = [...storefrontAuthoring.mediaOptions].sort((left, right) => {
    if (left.selected !== right.selected) return left.selected ? -1 : 1;
    return left.selected ? left.position - right.position : left.source_position - right.source_position;
  });
  if (!options.length) {
    container.append(el('p', 'No ready image is available on the current published artwork revision.'));
    return;
  }
  for (const option of options) {
    const card = el('article', null, {class: 'storefront-authoring-media-card', dataset: {selected: String(option.selected), available: String(option.available)}});
    const choose = el('input', null, {type: 'checkbox', checked: option.selected, disabled: !option.available, dataset: {authoringUnavailable: String(!option.available)}});
    choose.setAttribute('aria-label', option.available ? `Use image ${option.source_position + 1}` : `Image ${option.source_position + 1} unavailable on the current published revision`);
    choose.addEventListener('change', () => {
      if (choose.checked && selected.length >= MAX_PHOTOS) {
        choose.checked = false;
        setStorefrontAuthoringStatus('Choose no more than four images.', true);
        return;
      }
      option.selected = choose.checked;
      normalizeSelectedAuthoringMedia();
      renderStorefrontAuthoringMedia();
    });
    const chooseLabel = el('label', null, {class: 'storefront-authoring-media-choice'});
    chooseLabel.append(choose, el('span', option.available ? option.selected ? `Selected image ${option.position + 1}` : 'Include this image' : 'Previously selected image — unavailable on the current published revision'));
    card.append(chooseLabel);
    const image = el('img', null, {alt: option.alt || 'Published artwork image'});
    if (option.display_url) void privateImage(image, option.display_url);
    else image.hidden = true;
    card.append(image);
    const details = el('div', null, {class: 'storefront-authoring-media-details', hidden: !option.selected});
    const alt = el('textarea', null, {rows: 3, maxLength: 500, value: option.alt, disabled: !option.selected, dataset: {authoringInactive: String(!option.selected)}});
    alt.addEventListener('input', () => { option.alt = alt.value; });
    const locale = el('input', null, {type: 'text', maxLength: 16, value: option.locale, disabled: !option.selected, dataset: {authoringInactive: String(!option.selected)}});
    locale.addEventListener('input', () => { option.locale = locale.value; });
    const direction = el('select', null, {disabled: !option.selected, dataset: {authoringInactive: String(!option.selected)}});
    direction.append(
      el('option', 'Left to right', {value: 'ltr', selected: option.direction === 'ltr'}),
      el('option', 'Right to left', {value: 'rtl', selected: option.direction === 'rtl'})
    );
    direction.addEventListener('change', () => { option.direction = direction.value; });
    const primary = el('input', null, {type: 'radio', name: 'storefront-authoring-primary', checked: option.is_primary, disabled: !option.selected, dataset: {authoringInactive: String(!option.selected)}});
    primary.setAttribute('aria-label', `Make image ${option.position + 1} primary`);
    primary.addEventListener('change', () => {
      if (!primary.checked) return;
      for (const item of storefrontAuthoring.mediaOptions) item.is_primary = item === option;
    });
    const primaryLabel = el('label', null, {class: 'storefront-authoring-primary'});
    primaryLabel.append(primary, el('span', 'Primary image'));
    const fields = el('div', null, {class: 'field-grid three'});
    fields.append(inputLabel('Alternative text', alt), inputLabel('Language tag', locale), inputLabel('Text direction', direction));
    const order = el('div', null, {class: 'storefront-authoring-media-order'});
    const up = el('button', 'Move up', {type: 'button', class: 'secondary', disabled: !option.selected || option.position === 0, dataset: {authoringInactive: String(!option.selected || option.position === 0)}});
    up.addEventListener('click', () => moveAuthoringMedia(option, -1));
    const down = el('button', 'Move down', {type: 'button', class: 'secondary', disabled: !option.selected || option.position === selected.length - 1, dataset: {authoringInactive: String(!option.selected || option.position === selected.length - 1)}});
    down.addEventListener('click', () => moveAuthoringMedia(option, 1));
    order.append(primaryLabel, up, down);
    details.append(fields, order);
    card.append(details);
    container.append(card);
  }
}

function setStorefrontAuthoringStatus(message, error = false) {
  const status = $('#storefront-authoring-status');
  status.textContent = message;
  status.className = error ? 'message error' : 'message notice';
}

function applyStorefrontAuthoringContentDirection() {
  const direction = $('#storefront-authoring-direction').value === 'rtl' ? 'rtl' : 'ltr';
  for (const field of [
    $('#storefront-authoring-slug'),
    $('#storefront-authoring-title'),
    $('#storefront-authoring-description'),
    $('#storefront-authoring-taxonomy')
  ]) field.dir = field === $('#storefront-authoring-slug') ? 'ltr' : direction;
}

function setStorefrontAuthoringLocked(locked) {
  for (const control of document.querySelectorAll('#storefront-authoring-form input, #storefront-authoring-form textarea, #storefront-authoring-form select, #storefront-authoring-media button')) {
    control.disabled = locked || control.dataset.authoringUnavailable === 'true' || control.dataset.authoringInactive === 'true';
  }
  $('#storefront-authoring-submit').disabled = locked;
  $('#storefront-authoring-cancel').disabled = locked;
  $('#storefront-authoring-retry').disabled = locked;
  $('#storefront-authoring-abandon').disabled = locked;
}

function showStorefrontAuthoringMode(mode) {
  const ambiguous = mode === 'ambiguous';
  $('#storefront-authoring-submit').hidden = ambiguous;
  $('#storefront-authoring-cancel').hidden = ambiguous;
  $('#storefront-authoring-retry').hidden = !ambiguous;
  $('#storefront-authoring-abandon').hidden = !ambiguous;
  setStorefrontAuthoringLocked(mode === 'busy' || ambiguous);
  if (ambiguous) {
    $('#storefront-authoring-retry').disabled = false;
    $('#storefront-authoring-abandon').disabled = false;
  }
}

function closeStorefrontAuthoring({restoreFocus = true} = {}) {
  const invoker = storefrontAuthoring?.invoker;
  authoringAttempts.abandon();
  storefrontAuthoring = null;
  const dialog = $('#storefront-authoring-dialog');
  if (dialog.open) dialog.close();
  $('#storefront-authoring-form').reset();
  replace($('#storefront-authoring-media'));
  setStorefrontAuthoringStatus('');
  if (restoreFocus && invoker && invoker.isConnected !== false && typeof invoker.focus === 'function') invoker.focus();
}

function openStorefrontAuthoring(command, invoker) {
  if (publicationNavigationBlocked() || !command || !['CREATE', 'UPDATE'].includes(command.action)) return;
  const membershipId = command.action === 'UPDATE' ? command.context?.membership_id : null;
  const path = membershipAuthoringPath(command.storefrontSlug, command.action, membershipId);
  if (!path || !command.draft || !command.context) return;
  authoringAttempts.abandon();
  storefrontAuthoring = {
    command: {
      action: command.action,
      storefrontSlug: command.storefrontSlug,
      context: Object.freeze({...command.context})
    },
    invoker,
    path,
    method: command.action === 'CREATE' ? 'POST' : 'PUT',
    mediaOptions: []
  };
  storefrontAuthoring.mediaOptions = normalizeAuthoringMediaOptions(command);
  $('#storefront-authoring-heading').textContent = command.action === 'CREATE' ? 'Create storefront membership draft' : 'Edit storefront membership draft';
  $('#storefront-authoring-store').textContent = storefrontLabel(command.storefrontSlug);
  $('#storefront-authoring-slug').value = command.draft.storefront_slug || '';
  $('#storefront-authoring-title').value = command.draft.public_title || '';
  $('#storefront-authoring-description').value = command.draft.public_description || '';
  $('#storefront-authoring-taxonomy').value = command.draft.taxonomy_label || '';
  $('#storefront-authoring-sale').checked = command.draft.offered_for_sale === true;
  $('#storefront-authoring-locale').value = command.draft.locale || 'en';
  $('#storefront-authoring-direction').value = command.draft.direction === 'rtl' ? 'rtl' : 'ltr';
  applyStorefrontAuthoringContentDirection();
  renderStorefrontAuthoringMedia();
  setStorefrontAuthoringStatus('Review the storefront-specific copy and exact current-revision media before saving.');
  showStorefrontAuthoringMode('ready');
  $('#storefront-authoring-dialog').showModal();
  $('#storefront-authoring-slug').focus();
}

function storefrontAuthoringDraftFromForm() {
  const selected = normalizeSelectedAuthoringMedia();
  return {
    storefront_slug: $('#storefront-authoring-slug').value,
    public_title: $('#storefront-authoring-title').value,
    public_description: $('#storefront-authoring-description').value,
    taxonomy_label: $('#storefront-authoring-taxonomy').value,
    offered_for_sale: $('#storefront-authoring-sale').checked,
    locale: $('#storefront-authoring-locale').value,
    direction: $('#storefront-authoring-direction').value,
    media: selected.map((item, position) => ({
      asset_id: item.asset_id,
      alt: item.alt,
      locale: item.locale,
      direction: item.direction,
      position,
      is_primary: item.is_primary
    }))
  };
}

function focusStorefrontAuthoringField(field) {
  const byField = {
    storefront_slug: '#storefront-authoring-slug',
    public_title: '#storefront-authoring-title',
    public_description: '#storefront-authoring-description',
    taxonomy_label: '#storefront-authoring-taxonomy',
    offered_for_sale: '#storefront-authoring-sale',
    locale: '#storefront-authoring-locale',
    direction: '#storefront-authoring-direction',
    media: '#storefront-authoring-media'
  };
  $(byField[field] || '#storefront-authoring-form')?.focus();
}

async function refreshStorefrontAfterAuthoring(message, error = false) {
  const slug = storefrontAuthoring?.command.storefrontSlug || storefrontPreview.slug;
  closeStorefrontAuthoring({restoreFocus: false});
  storefrontPreview.slug = slug;
  storefrontPreview.page = 1;
  for (const tab of document.querySelectorAll('.storefront-tab')) {
    const selected = tab.dataset.storefrontSlug === slug;
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    tab.tabIndex = selected ? 0 : -1;
  }
  $('#storefront-preview-panel').setAttribute('aria-labelledby', slug === 'hebrew-jewish' ? 'storefront-tab-hebrew' : 'storefront-tab-catholic');
  announce(message, error);
  await loadStorefrontPreview();
}

async function sendStorefrontAuthoring({retry = false} = {}) {
  if (!storefrontAuthoring || authoringAttempts.busy) return;
  let attempt = null;
  if (retry) {
    if (!authoringAttempts.ambiguous || !authoringAttempts.attempt) return;
  } else {
    if (authoringAttempts.ambiguous) return;
    const draft = storefrontAuthoringDraftFromForm();
    const validation = validateMembershipAuthoringDraft(draft);
    if (!validation.valid) {
      setStorefrontAuthoringStatus(validation.message, true);
      focusStorefrontAuthoringField(validation.field);
      return;
    }
    const body = createMembershipAuthoringBody(
      storefrontAuthoring.command.action,
      storefrontAuthoring.command.context,
      newStorefrontAuthoringRequestId(),
      validation.value
    );
    if (!body) {
      setStorefrontAuthoringStatus('This authoring context is no longer valid. Close the dialog and refresh the storefront preview.', true);
      return;
    }
    attempt = {path: storefrontAuthoring.path, method: storefrontAuthoring.method, body};
  }
  showStorefrontAuthoringMode('busy');
  setStorefrontAuthoringStatus(retry ? 'Retrying the exact same authoring request…' : 'Saving the membership draft…');
  const result = await authoringAttempts.submit(attempt);
  const disposition = membershipAuthoringResultDisposition(result.kind);
  if (!storefrontAuthoring || disposition.mode === 'busy') return;
  if (disposition.mode === 'complete') {
    await refreshStorefrontAfterAuthoring('Storefront membership draft saved. The owner preview has been refreshed.');
    return;
  }
  if (disposition.mode === 'ambiguous') {
    showStorefrontAuthoringMode('ambiguous');
    setStorefrontAuthoringStatus('The server result is unknown. Do not navigate or change fields. Retry the exact same request or explicitly abandon this attempt.', true);
    $('#storefront-authoring-retry').focus();
    return;
  }
  if (disposition.mode === 'correction') {
    showStorefrontAuthoringMode('ready');
    setStorefrontAuthoringStatus('The draft was not accepted. Correct the fields; the next save will use a new request identifier.', true);
    focusStorefrontAuthoringField('form');
    return;
  }
  if (disposition.mode === 'refresh') {
    const message = result.kind === 'conflict'
      ? 'The membership changed or already exists. No override was attempted; review the refreshed storefront preview.'
      : result.kind === 'unready'
        ? 'The server found that the artwork or media is no longer eligible. Review the refreshed storefront preview.'
        : 'The membership draft was not saved. Review the refreshed storefront preview before trying again.';
    await refreshStorefrontAfterAuthoring(message, true);
    return;
  }
  if (disposition.mode === 'unauthorized') {
    closeStorefrontAuthoring();
    announce('This owner session cannot author that storefront membership. No permission or reviewer access was added.', true);
  }
}

function setStorefrontSeoStatus(message, error = false) {
  const status = $('#storefront-seo-status');
  status.textContent = message;
  status.className = error ? 'message error' : 'message notice';
}

function storefrontSeoCodePoints(value) {
  return Array.from(String(value || '').normalize('NFKC').trim()).length;
}

function updateStorefrontSeoPreview({resetConfirmation = false} = {}) {
  const title = $('#storefront-seo-title').value;
  const description = $('#storefront-seo-description').value;
  const titleCount = storefrontSeoCodePoints(title);
  const descriptionCount = storefrontSeoCodePoints(description);
  $('#storefront-seo-title-count').textContent = `${titleCount} of 160 Unicode characters`;
  $('#storefront-seo-description-count').textContent = `${descriptionCount} of 320 Unicode characters`;
  $('#storefront-seo-title-count').dataset.limit = titleCount > 160 ? 'exceeded' : titleCount >= 50 && titleCount <= 60 ? 'recommended' : 'allowed';
  $('#storefront-seo-description-count').dataset.limit = descriptionCount > 320 ? 'exceeded' : descriptionCount >= 120 && descriptionCount <= 160 ? 'recommended' : 'allowed';
  $('#storefront-seo-social-title').textContent = title.normalize('NFKC').trim() || 'SEO title preview';
  $('#storefront-seo-social-description').textContent = description.normalize('NFKC').trim() || 'No meta description recorded.';
  if (resetConfirmation) $('#storefront-seo-confirm').checked = false;
}

function applyStorefrontSeoContentAttributes(locale, direction) {
  const attrs = safePreviewContentAttributes(locale, direction);
  for (const target of [$('#storefront-seo-title'), $('#storefront-seo-description'), $('.storefront-seo-social-preview')]) {
    target.removeAttribute('lang');
    target.removeAttribute('dir');
    for (const [name, value] of Object.entries(attrs)) target.setAttribute(name, value);
  }
}

function setStorefrontSeoLocked(locked) {
  for (const control of document.querySelectorAll('#storefront-seo-form input, #storefront-seo-form textarea, #storefront-seo-form button')) control.disabled = locked;
  $('#storefront-seo-canonical').disabled = false;
  $('#storefront-seo-canonical').readOnly = true;
}

function showStorefrontSeoMode(mode) {
  const ambiguous = mode === 'ambiguous';
  $('#storefront-seo-submit').hidden = ambiguous;
  $('#storefront-seo-cancel').hidden = ambiguous;
  $('#storefront-seo-retry').hidden = !ambiguous;
  $('#storefront-seo-abandon').hidden = !ambiguous;
  setStorefrontSeoLocked(mode === 'busy' || ambiguous);
  if (ambiguous) {
    $('#storefront-seo-retry').disabled = false;
    $('#storefront-seo-abandon').disabled = false;
  }
}

function closeStorefrontSeo({restoreFocus = true} = {}) {
  const invoker = storefrontSeo?.invoker;
  seoAttempts.abandon();
  storefrontSeo = null;
  const dialog = $('#storefront-seo-dialog');
  if (dialog.open) dialog.close();
  $('#storefront-seo-form').reset();
  $('#storefront-seo-canonical').value = '';
  $('#storefront-seo-version').textContent = '';
  setStorefrontSeoStatus('');
  updateStorefrontSeoPreview();
  if (restoreFocus && invoker && invoker.isConnected !== false && typeof invoker.focus === 'function') invoker.focus();
}

function openStorefrontSeo(command, invoker) {
  if (publicationNavigationBlocked() || !command?.context) return;
  const path = membershipSeoPath(command.storefrontSlug, command.context.membership_id);
  if (!path) return;
  seoAttempts.abandon();
  storefrontSeo = {
    command: Object.freeze({
      storefrontSlug: command.storefrontSlug,
      context: Object.freeze({...command.context}),
      locale: command.locale,
      direction: command.direction
    }),
    invoker,
    path
  };
  $('#storefront-seo-store').textContent = `${storefrontLabel(command.storefrontSlug)} · ${command.membershipTitle}`;
  const currentSeoVersion = command.context.expected_seo_version;
  $('#storefront-seo-version').textContent = `Membership content version ${command.context.expected_membership_content_version} · ${currentSeoVersion === null ? 'No SEO version saved yet' : `Current SEO version ${currentSeoVersion}`}`;
  $('#storefront-seo-title').value = command.seoTitle || '';
  $('#storefront-seo-description').value = command.metaDescription || '';
  $('#storefront-seo-note').value = '';
  $('#storefront-seo-confirm').checked = false;
  $('#storefront-seo-canonical').value = command.canonicalUrl || '';
  applyStorefrontSeoContentAttributes(command.locale, command.direction);
  updateStorefrontSeoPreview();
  setStorefrontSeoStatus('Review the exact storefront metadata and derived canonical preview before saving a new immutable SEO version.');
  showStorefrontSeoMode('ready');
  $('#storefront-seo-dialog').showModal();
  $('#storefront-seo-title').focus();
}

function focusStorefrontSeoField(field) {
  const byField = {
    seo_title: '#storefront-seo-title',
    meta_description: '#storefront-seo-description',
    note: '#storefront-seo-note',
    confirmation: '#storefront-seo-confirm'
  };
  $(byField[field] || '#storefront-seo-form')?.focus();
}

async function refreshStorefrontAfterSeo(message, error = false) {
  const slug = storefrontSeo?.command.storefrontSlug || storefrontPreview.slug;
  closeStorefrontSeo({restoreFocus: false});
  storefrontPreview.slug = slug;
  announce(message, error);
  await loadStorefrontPreview();
  $('#storefront-preview-status').focus();
}

async function sendStorefrontSeo({retry = false} = {}) {
  if (!storefrontSeo || seoAttempts.busy) return;
  let attempt = null;
  if (retry) {
    if (!seoAttempts.ambiguous || !seoAttempts.attempt) return;
  } else {
    if (seoAttempts.ambiguous) return;
    const validation = validateMembershipSeoFields({
      confirmed: $('#storefront-seo-confirm').checked,
      seo_title: $('#storefront-seo-title').value,
      meta_description: $('#storefront-seo-description').value,
      note: $('#storefront-seo-note').value
    });
    if (!validation.valid) {
      setStorefrontSeoStatus(validation.message, true);
      focusStorefrontSeoField(validation.field);
      return;
    }
    const body = createMembershipSeoBody(storefrontSeo.command.context, uuid(), validation.value);
    if (!body) {
      setStorefrontSeoStatus('This SEO preview context is no longer valid. Close the dialog and refresh the storefront preview.', true);
      return;
    }
    attempt = {path: storefrontSeo.path, method: 'PUT', body};
  }
  showStorefrontSeoMode('busy');
  setStorefrontSeoStatus(retry ? 'Retrying the exact same SEO request…' : 'Saving a new immutable SEO version…');
  const result = await seoAttempts.submit(attempt);
  const disposition = membershipSeoResultDisposition(result.kind);
  if (!storefrontSeo || disposition.mode === 'busy') return;
  if (disposition.mode === 'complete') {
    await refreshStorefrontAfterSeo('Storefront SEO metadata saved. The exact preview has been refreshed.');
    return;
  }
  if (disposition.mode === 'ambiguous') {
    showStorefrontSeoMode('ambiguous');
    setStorefrontSeoStatus('The server result is unknown. Do not navigate or edit fields. Retry the exact same request or explicitly abandon this attempt.', true);
    $('#storefront-seo-retry').focus();
    return;
  }
  if (disposition.mode === 'correction') {
    showStorefrontSeoMode('ready');
    $('#storefront-seo-confirm').checked = false;
    const field = Object.keys(result.field_errors || {}).find((name) => ['seo_title', 'meta_description', 'note', 'confirmation'].includes(name)) || 'seo_title';
    setStorefrontSeoStatus(result.field_errors?.[field] || 'The SEO fields were not accepted. Correct them and confirm again; the next save will use a new request identifier.', true);
    focusStorefrontSeoField(field);
    return;
  }
  if (disposition.mode === 'refresh') {
    const message = result.kind === 'conflict'
      ? 'The membership or SEO version changed. No override was attempted; review the refreshed storefront preview.'
      : result.kind === 'unready'
        ? 'This membership is no longer editable or has become bound. No SEO change was attempted.'
        : 'The SEO metadata was not saved. Review the refreshed storefront preview before trying again.';
    await refreshStorefrontAfterSeo(message, true);
    return;
  }
  if (disposition.mode === 'unauthorized') {
    closeStorefrontSeo();
    announce('This owner session cannot edit that SEO metadata. No permission or reviewer access was added.', true);
  }
}

function publicationNavigationBlocked() {
  const blocked = publicationAttempts.busy || publicationAttempts.ambiguous
    || authoringAttempts.busy || authoringAttempts.ambiguous
    || seoAttempts.busy || seoAttempts.ambiguous
    || lifecycleAttempts.busy || lifecycleAttempts.ambiguous
    || orderingAttempts.busy || orderingAttempts.ambiguous
    || storefrontOrdering?.loading === true || storefrontOrderingHasChanges();
  if (blocked && storefrontAuthoring) {
    setStorefrontAuthoringStatus(authoringAttempts.ambiguous
      ? 'The server result is unknown. Retry the same request or explicitly abandon this attempt before navigating.'
      : 'Wait for the current authoring request to finish before navigating.', true);
  }
  if (blocked && storefrontCommand) {
    $('#storefront-command-status').textContent = publicationAttempts.ambiguous
      ? 'The server result is unknown. Retry the same request or explicitly abandon this attempt before navigating.'
      : 'Wait for the current workflow request to finish before navigating.';
    $('#storefront-command-status').className = 'message error';
  }
  if (blocked && storefrontSeo) {
    setStorefrontSeoStatus(seoAttempts.ambiguous
      ? 'The server result is unknown. Retry the exact same request or explicitly abandon this attempt before navigating.'
      : 'Wait for the current SEO request to finish before navigating.', true);
  }
  if (blocked && storefrontLifecycle) {
    setStorefrontLifecycleStatus(lifecycleAttempts.ambiguous
      ? 'The server result is unknown. Retry the same request or explicitly abandon this attempt before navigating.'
      : 'Wait for the current lifecycle request to finish before navigating.', true);
  }
  if (blocked && storefrontOrdering) {
    setStorefrontOrderingStatus(orderingAttempts.ambiguous
      ? 'The server result is unknown. Retry the exact same request or explicitly abandon this attempt before navigating.'
      : storefrontOrdering.loading
        ? 'Wait for the complete version-pinned manifest to finish loading before navigating.'
        : orderingAttempts.busy
          ? 'Wait for the current membership-order request to finish before navigating.'
          : 'Save or cancel the staged complete membership order before navigating.', true);
  }
  return blocked;
}

function setStorefrontCommandStatus(message, error = false) {
  const status = $('#storefront-command-status');
  status.textContent = message;
  status.className = error ? 'message error' : 'message notice';
}

function setStorefrontCommandLocked(locked) {
  const rules = storefrontCommand?.rules || publicationFieldRules('');
  $('#storefront-command-note').disabled = locked || !rules.note;
  $('#storefront-command-approval').disabled = locked || !rules.approval;
  $('#storefront-command-confirm').disabled = locked;
  $('#storefront-command-submit').disabled = locked;
  $('#storefront-command-cancel').disabled = locked;
  $('#storefront-command-retry').disabled = locked;
  $('#storefront-command-abandon').disabled = locked;
}

function showStorefrontCommandMode(mode) {
  const ambiguous = mode === 'ambiguous';
  $('#storefront-command-submit').hidden = ambiguous;
  $('#storefront-command-cancel').hidden = ambiguous;
  $('#storefront-command-retry').hidden = !ambiguous;
  $('#storefront-command-abandon').hidden = !ambiguous;
  setStorefrontCommandLocked(mode === 'busy' || ambiguous);
  if (ambiguous) {
    $('#storefront-command-retry').disabled = false;
    $('#storefront-command-abandon').disabled = false;
  }
}

function configureStorefrontCommandFields(rules) {
  const noteGroup = $('#storefront-command-note-group');
  const note = $('#storefront-command-note');
  const approvalGroup = $('#storefront-command-approval-group');
  const approval = $('#storefront-command-approval');
  noteGroup.hidden = !rules.note;
  note.required = rules.note_required;
  note.minLength = rules.note_min;
  note.maxLength = rules.note_max;
  note.disabled = !rules.note;
  approvalGroup.hidden = !rules.approval;
  approval.required = rules.approval_required;
  approval.minLength = rules.approval_min;
  approval.maxLength = rules.approval_max;
  approval.disabled = !rules.approval;
}

function closeStorefrontCommand({restoreFocus = true} = {}) {
  const invoker = storefrontCommand?.invoker;
  publicationAttempts.abandon();
  storefrontCommand = null;
  const dialog = $('#storefront-command-dialog');
  if (dialog.open) dialog.close();
  $('#storefront-command-note').value = '';
  $('#storefront-command-approval').value = '';
  $('#storefront-command-confirm').checked = false;
  setStorefrontCommandStatus('');
  if (restoreFocus && invoker && invoker.isConnected !== false && typeof invoker.focus === 'function') invoker.focus();
}

function openStorefrontCommand(command, invoker) {
  if (publicationNavigationBlocked() || !command || !publicationActionDefinition(command.action)) return;
  const path = publicationCommandPath(command.storefrontSlug, command.commandContext?.membership_id);
  if (!path) return;
  publicationAttempts.abandon();
  const frozenCommand = Object.freeze({
    action: command.action,
    commandContext: Object.freeze({...command.commandContext}),
    storefrontSlug: command.storefrontSlug,
    title: command.title,
    locale: command.locale,
    direction: command.direction
  });
  const definition = publicationActionDefinition(frozenCommand.action);
  const rules = publicationFieldRules(frozenCommand.action);
  storefrontCommand = {command: frozenCommand, invoker, path, rules};
  $('#storefront-command-heading').textContent = definition.heading;
  $('#storefront-command-consequence').textContent = definition.consequence;
  $('#storefront-command-submit').textContent = definition.label;
  const itemTitle = $('#storefront-command-item-title');
  itemTitle.textContent = frozenCommand.title;
  itemTitle.removeAttribute('lang');
  itemTitle.removeAttribute('dir');
  for (const [name, value] of Object.entries(safePreviewContentAttributes(frozenCommand.locale, frozenCommand.direction))) itemTitle.setAttribute(name, value);
  $('#storefront-command-note').value = '';
  $('#storefront-command-approval').value = '';
  $('#storefront-command-confirm').checked = false;
  configureStorefrontCommandFields(rules);
  setStorefrontCommandStatus('Review the consequence and explicitly confirm before sending.');
  showStorefrontCommandMode('ready');
  $('#storefront-command-dialog').showModal();
  (rules.note ? $('#storefront-command-note') : $('#storefront-command-confirm')).focus();
}

async function refreshStorefrontAfterCommand(message, error = false) {
  closeStorefrontCommand({restoreFocus: false});
  announce(message, error);
  await loadStorefrontPreview();
  $('#storefront-preview-status').focus();
}

function focusStorefrontCommandField(field) {
  if (field === 'note') $('#storefront-command-note').focus();
  else if (field === 'approval_ref') $('#storefront-command-approval').focus();
  else $('#storefront-command-confirm').focus();
}

async function sendStorefrontCommand({retry = false} = {}) {
  if (!storefrontCommand || publicationAttempts.busy) return;
  let attempt = null;
  if (retry) {
    if (!publicationAttempts.ambiguous || !publicationAttempts.attempt) return;
  } else {
    if (publicationAttempts.ambiguous) return;
    const values = {
      confirmed: $('#storefront-command-confirm').checked,
      note: $('#storefront-command-note').value,
      approval_ref: $('#storefront-command-approval').value
    };
    const validation = validatePublicationFields(storefrontCommand.command.action, values);
    if (!validation.valid) {
      setStorefrontCommandStatus(validation.message, true);
      focusStorefrontCommandField(validation.field);
      return;
    }
    const body = createPublicationCommandBody(
      storefrontCommand.command.action,
      storefrontCommand.command.commandContext,
      uuid(),
      validation
    );
    if (!body) {
      setStorefrontCommandStatus('This preview can no longer be used. Close the dialog and refresh the preview.', true);
      return;
    }
    attempt = {path: storefrontCommand.path, body};
  }
  showStorefrontCommandMode('busy');
  setStorefrontCommandStatus(retry ? 'Retrying the exact same request…' : 'Sending workflow action…');
  const result = await publicationAttempts.submit(attempt);
  const disposition = publicationResultDisposition(result.kind);
  if (!storefrontCommand || disposition.mode === 'busy') return;
  if (disposition.mode === 'complete') {
    await refreshStorefrontAfterCommand('Owner workflow action completed. The storefront preview has been refreshed.');
    return;
  }
  if (disposition.mode === 'ambiguous') {
    showStorefrontCommandMode('ambiguous');
    setStorefrontCommandStatus('The server result is unknown. Do not navigate or edit fields. Retry the same request or explicitly abandon this attempt.', true);
    $('#storefront-command-retry').focus();
    return;
  }
  if (disposition.mode === 'correction') {
    showStorefrontCommandMode('ready');
    configureStorefrontCommandFields(storefrontCommand.rules);
    $('#storefront-command-confirm').checked = false;
    setStorefrontCommandStatus('The command was not accepted. Review the fields and confirm again; the next send will use a new request.', true);
    focusStorefrontCommandField(storefrontCommand.rules.note ? 'note' : 'confirmation');
    return;
  }
  if (disposition.mode === 'refresh') {
    const message = result.kind === 'conflict'
      ? 'The preview context changed. No override was attempted; review the refreshed storefront state.'
      : result.kind === 'unready'
        ? 'The server found that publication readiness is incomplete. No override was attempted; review the refreshed preview.'
        : 'The workflow action was not completed. Review the refreshed preview before trying again.';
    await refreshStorefrontAfterCommand(message, true);
    return;
  }
  if (disposition.mode === 'unauthorized') {
    closeStorefrontCommand();
    announce('This owner session cannot send that workflow action. No permission or reviewer access was added.', true);
    return;
  }
}

function setStorefrontLifecycleStatus(message, error = false) {
  const status = $('#storefront-lifecycle-status');
  status.textContent = message;
  status.className = error ? 'message error' : 'message notice';
}

function setStorefrontLifecycleLocked(locked) {
  $('#storefront-lifecycle-note').disabled = locked;
  $('#storefront-lifecycle-confirm').disabled = locked;
  $('#storefront-lifecycle-submit').disabled = locked;
  $('#storefront-lifecycle-cancel').disabled = locked;
  $('#storefront-lifecycle-retry').disabled = locked;
  $('#storefront-lifecycle-abandon').disabled = locked;
}

function showStorefrontLifecycleMode(mode) {
  const ambiguous = mode === 'ambiguous';
  $('#storefront-lifecycle-submit').hidden = ambiguous;
  $('#storefront-lifecycle-cancel').hidden = ambiguous;
  $('#storefront-lifecycle-retry').hidden = !ambiguous;
  $('#storefront-lifecycle-abandon').hidden = !ambiguous;
  setStorefrontLifecycleLocked(mode === 'busy' || ambiguous);
  if (ambiguous) {
    $('#storefront-lifecycle-retry').disabled = false;
    $('#storefront-lifecycle-abandon').disabled = false;
  }
}

function closeStorefrontLifecycle({restoreFocus = true} = {}) {
  const invoker = storefrontLifecycle?.invoker;
  lifecycleAttempts.abandon();
  storefrontLifecycle = null;
  const dialog = $('#storefront-lifecycle-dialog');
  if (dialog.open) dialog.close();
  $('#storefront-lifecycle-note').value = '';
  $('#storefront-lifecycle-confirm').checked = false;
  setStorefrontLifecycleStatus('');
  if (restoreFocus && invoker && invoker.isConnected !== false && typeof invoker.focus === 'function') invoker.focus();
}

function openStorefrontLifecycle(command, invoker) {
  const definition = membershipLifecycleActionDefinition(command?.action);
  const membershipId = command?.lifecycleContext?.membership_id;
  const path = membershipLifecyclePath(command?.storefrontSlug, membershipId);
  const consequence = membershipLifecycleConsequence(command?.action, command?.restoreDestination);
  if (publicationNavigationBlocked() || !definition || !path || !consequence) return;
  lifecycleAttempts.abandon();
  const frozenCommand = Object.freeze({
    action: command.action,
    lifecycleContext: Object.freeze({...command.lifecycleContext}),
    storefrontSlug: command.storefrontSlug,
    title: command.title,
    membershipSlug: command.membershipSlug,
    currentState: command.currentState,
    restoreDestination: command.restoreDestination,
    locale: command.locale,
    direction: command.direction
  });
  storefrontLifecycle = {command: frozenCommand, invoker, path};
  $('#storefront-lifecycle-heading').textContent = definition.heading;
  $('#storefront-lifecycle-consequence').textContent = consequence;
  const storeLabel = frozenCommand.storefrontSlug === 'hebrew-jewish' ? 'Hebrew/Jewish' : 'Catholic/Christian';
  $('#storefront-lifecycle-store-state').textContent = `${storeLabel} · ${frozenCommand.currentState}`;
  $('#storefront-lifecycle-slug').textContent = frozenCommand.membershipSlug
    ? `Storefront slug: ${frozenCommand.membershipSlug}`
    : 'Storefront slug unavailable';
  const itemTitle = $('#storefront-lifecycle-item-title');
  itemTitle.textContent = frozenCommand.title;
  itemTitle.removeAttribute('lang');
  itemTitle.removeAttribute('dir');
  for (const [name, value] of Object.entries(safePreviewContentAttributes(frozenCommand.locale, frozenCommand.direction))) itemTitle.setAttribute(name, value);
  const submit = $('#storefront-lifecycle-submit');
  submit.textContent = definition.label;
  submit.className = frozenCommand.action === 'ARCHIVE' ? 'danger' : 'primary';
  $('#storefront-lifecycle-note').value = '';
  $('#storefront-lifecycle-confirm').checked = false;
  setStorefrontLifecycleStatus('Enter the required audit note and explicitly confirm this exact lifecycle action.');
  showStorefrontLifecycleMode('ready');
  $('#storefront-lifecycle-dialog').showModal();
  $('#storefront-lifecycle-note').focus();
}

async function refreshStorefrontAfterLifecycle(message, error = false) {
  closeStorefrontLifecycle({restoreFocus: false});
  announce(message, error);
  await loadStorefrontPreview();
  $('#storefront-preview-status').focus();
}

async function sendStorefrontLifecycle({retry = false} = {}) {
  if (!storefrontLifecycle || lifecycleAttempts.busy) return;
  let attempt = null;
  if (retry) {
    if (!lifecycleAttempts.ambiguous || !lifecycleAttempts.attempt) return;
  } else {
    if (lifecycleAttempts.ambiguous) return;
    const validation = validateMembershipLifecycleFields(storefrontLifecycle.command.action, {
      confirmed: $('#storefront-lifecycle-confirm').checked,
      note: $('#storefront-lifecycle-note').value
    });
    if (!validation.valid) {
      setStorefrontLifecycleStatus(validation.message, true);
      (validation.field === 'note' ? $('#storefront-lifecycle-note') : $('#storefront-lifecycle-confirm')).focus();
      return;
    }
    const body = createMembershipLifecycleBody(
      storefrontLifecycle.command.action,
      storefrontLifecycle.command.lifecycleContext,
      newStorefrontLifecycleRequestId(),
      validation
    );
    if (!body) {
      setStorefrontLifecycleStatus('This lifecycle preview can no longer be used. Close the dialog and refresh the preview.', true);
      return;
    }
    attempt = {path: storefrontLifecycle.path, body};
  }
  showStorefrontLifecycleMode('busy');
  setStorefrontLifecycleStatus(retry ? 'Retrying the exact same lifecycle request…' : 'Sending membership lifecycle action…');
  const result = await lifecycleAttempts.submit(attempt);
  const disposition = membershipLifecycleResultDisposition(result.kind);
  if (!storefrontLifecycle || disposition.mode === 'busy') return;
  if (disposition.mode === 'complete') {
    const action = storefrontLifecycle.command.action;
    await refreshStorefrontAfterLifecycle(action === 'ARCHIVE'
      ? 'Storefront membership archived. It is no longer public, and its history was preserved.'
      : 'Storefront membership restored privately. It was not republished.');
    return;
  }
  if (disposition.mode === 'ambiguous') {
    showStorefrontLifecycleMode('ambiguous');
    setStorefrontLifecycleStatus('The server result is unknown. Do not navigate or edit the note. Retry the exact same request or explicitly abandon this attempt.', true);
    $('#storefront-lifecycle-retry').focus();
    return;
  }
  if (disposition.mode === 'correction') {
    showStorefrontLifecycleMode('ready');
    $('#storefront-lifecycle-confirm').checked = false;
    setStorefrontLifecycleStatus('The lifecycle command was not accepted. Correct the audit note and confirm again; the next send will use a new request.', true);
    $('#storefront-lifecycle-note').focus();
    return;
  }
  if (disposition.mode === 'refresh') {
    await refreshStorefrontAfterLifecycle(result.kind === 'conflict'
      ? 'The membership changed. No override was attempted; review the refreshed storefront preview.'
      : 'The lifecycle action was not completed. Review the refreshed storefront preview before trying again.', true);
    return;
  }
  if (disposition.mode === 'unauthorized') {
    closeStorefrontLifecycle();
    announce('This session cannot archive or restore storefront memberships. No permission or reviewer access was added.', true);
  }
}

const STOREFRONT_ORDER_MANIFEST_PAGE_SIZE = 100;

function storefrontOrderingHasChanges() {
  if (!storefrontOrdering || !Array.isArray(storefrontOrdering.items) || !Array.isArray(storefrontOrdering.originalIds)) return false;
  const current = storefrontOrdering.items.map((item) => item.membership_id);
  return current.length === storefrontOrdering.originalIds.length
    && current.some((id, index) => id !== storefrontOrdering.originalIds[index]);
}

function setStorefrontOrderingStatus(message, error = false) {
  const status = $('#storefront-ordering-status');
  status.textContent = message;
  status.className = error ? 'message error' : 'message notice';
}

function setStorefrontOrderingLocked(locked) {
  for (const control of $('#storefront-ordering-list').querySelectorAll('button,input')) {
    control.disabled = locked || control.dataset.orderBoundary === 'true';
  }
  $('#storefront-ordering-note').disabled = locked;
  $('#storefront-ordering-confirm').disabled = locked;
  $('#storefront-ordering-cancel').disabled = locked;
  $('#storefront-ordering-submit').disabled = locked || !storefrontOrderingHasChanges() || storefrontOrdering?.unavailable === true;
}

function showStorefrontOrderingMode(mode) {
  const ambiguous = mode === 'ambiguous';
  const unverified = mode === 'unverified';
  $('#storefront-ordering-retry').hidden = !ambiguous;
  $('#storefront-ordering-abandon').hidden = !ambiguous;
  $('#storefront-ordering-reload').hidden = !unverified;
  $('#storefront-ordering-submit').hidden = ambiguous || unverified;
  $('#storefront-ordering-cancel').hidden = ambiguous;
  setStorefrontOrderingLocked(mode === 'loading' || mode === 'busy' || ambiguous || unverified);
  if (ambiguous) {
    $('#storefront-ordering-retry').disabled = false;
    $('#storefront-ordering-abandon').disabled = false;
  }
  if (unverified) {
    $('#storefront-ordering-reload').disabled = false;
    $('#storefront-ordering-cancel').disabled = false;
  }
}

function closeStorefrontOrdering({restoreFocus = true} = {}) {
  const invoker = storefrontOrdering?.invoker;
  orderingAttempts.abandon();
  storefrontOrdering = null;
  $('#storefront-ordering-dialog').close();
  $('#storefront-ordering-list').replaceChildren();
  $('#storefront-ordering-note').value = '';
  $('#storefront-ordering-confirm').checked = false;
  setStorefrontOrderingStatus('');
  if (restoreFocus && typeof invoker?.focus === 'function') invoker.focus();
}

function orderingMove(index, destination, focusIndex = destination) {
  if (!storefrontOrdering || storefrontOrdering.loading || storefrontOrdering.unavailable
    || storefrontOrdering.savedUnverified || orderingAttempts.busy || orderingAttempts.ambiguous
    || destination === index) return;
  const moved = moveStorefrontMembershipOrder(storefrontOrdering.items, index, destination);
  if (!moved) return;
  storefrontOrdering.items = moved;
  $('#storefront-ordering-confirm').checked = false;
  renderStorefrontOrderingList();
  const row = $('#storefront-ordering-list').children[focusIndex];
  if (typeof row?.focus === 'function') row.focus();
}

function renderStorefrontOrderingList() {
  const list = $('#storefront-ordering-list');
  replace(list);
  if (!storefrontOrdering || !Array.isArray(storefrontOrdering.items) || !storefrontOrdering.items.length) {
    list.append(el('li', 'No memberships are recorded for this storefront.'));
    setStorefrontOrderingLocked(false);
    return;
  }
  const length = storefrontOrdering.items.length;
  storefrontOrdering.items.forEach((item, index) => {
    const row = el('li', null, {class: 'storefront-ordering-item', tabindex: '-1'});
    row.dataset.state = item.publication_state;
    const title = el('div', item.public_title || 'Untitled membership', {class: 'storefront-ordering-title'});
    for (const [name, value] of Object.entries(safePreviewContentAttributes(item.locale, item.direction))) title.setAttribute(name, value);
    const meta = el('p', `Position ${index + 1} of ${length} · ${item.publication_state} · ${item.storefront_slug}`, {class: 'storefront-ordering-meta', dir: 'ltr'});
    const controls = el('div', null, {class: 'storefront-ordering-controls', dir: 'ltr'});
    const home = el('button', 'Home', {type: 'button', class: 'secondary', disabled: index === 0, 'data-order-boundary': index === 0 ? 'true' : 'false'});
    home.setAttribute('aria-label', `Move ${item.public_title || 'membership'} to first position`);
    home.addEventListener('click', () => orderingMove(index, 0, 0));
    const up = el('button', 'Move up', {type: 'button', class: 'secondary', disabled: index === 0, 'data-order-boundary': index === 0 ? 'true' : 'false'});
    up.addEventListener('click', () => orderingMove(index, index - 1, index - 1));
    const down = el('button', 'Move down', {type: 'button', class: 'secondary', disabled: index === length - 1, 'data-order-boundary': index === length - 1 ? 'true' : 'false'});
    down.addEventListener('click', () => orderingMove(index, index + 1, index + 1));
    const end = el('button', 'End', {type: 'button', class: 'secondary', disabled: index === length - 1, 'data-order-boundary': index === length - 1 ? 'true' : 'false'});
    end.setAttribute('aria-label', `Move ${item.public_title || 'membership'} to last position`);
    end.addEventListener('click', () => orderingMove(index, length - 1, length - 1));
    const destinationId = `storefront-ordering-position-${index + 1}`;
    const destination = el('input', null, {id: destinationId, type: 'number', min: '1', max: String(length), step: '1', value: String(index + 1), inputmode: 'numeric'});
    const destinationLabel = el('label', 'Move to position', {for: destinationId});
    destinationLabel.append(destination);
    const move = el('button', 'Move', {type: 'button', class: 'secondary'});
    move.addEventListener('click', () => {
      const target = Number(destination.value);
      if (Number.isSafeInteger(target) && target >= 1 && target <= length) orderingMove(index, target - 1, target - 1);
      else {
        setStorefrontOrderingStatus(`Choose a position from 1 to ${length}.`, true);
        destination.focus();
      }
    });
    row.addEventListener('keydown', (event) => {
      if (!event.altKey) return;
      const targets = {ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: length - 1};
      if (!Object.hasOwn(targets, event.key) || targets[event.key] < 0 || targets[event.key] >= length) return;
      event.preventDefault();
      orderingMove(index, targets[event.key], targets[event.key]);
    });
    controls.append(home, up, down, end, destinationLabel, move);
    row.append(title, meta, controls);
    list.append(row);
  });
  setStorefrontOrderingLocked(false);
}

async function fetchCompleteStorefrontOrderManifest(slug) {
  const paths = storefrontMembershipOrderPaths(slug);
  if (!paths) throw Object.assign(new Error('Storefront membership order is unavailable.'), {status: 404});
  const items = [];
  const seen = new Set();
  let orderVersion = null;
  let total = null;
  let pages = 1;
  for (let page = 1; page <= pages; page += 1) {
    const versionQuery = orderVersion == null ? '' : `&order_version=${encodeURIComponent(orderVersion)}`;
    const raw = await api(`${paths.manifest}?page=${page}&page_size=${STOREFRONT_ORDER_MANIFEST_PAGE_SIZE}${versionQuery}`);
    const normalized = validateStorefrontMembershipOrderPage(raw, slug, page, orderVersion);
    if (!normalized) throw Object.assign(new Error('Storefront membership order is unavailable.'), {status: 503});
    if (orderVersion == null) {
      if (normalized.page_size !== STOREFRONT_ORDER_MANIFEST_PAGE_SIZE
        || normalized.total > 5000 || normalized.pages > 50) {
        throw Object.assign(new Error('Storefront membership order metadata is invalid.'), {status: 503});
      }
      orderVersion = normalized.order_version;
      total = normalized.total;
      pages = normalized.pages;
    } else if (normalized.total !== total || normalized.pages !== pages) {
      throw Object.assign(new Error('Storefront membership order changed during loading.'), {status: 409});
    }
    for (const item of normalized.items) {
      if (seen.has(item.membership_id) || item.store_position !== items.length + 1) {
        throw Object.assign(new Error('Storefront membership order is unavailable.'), {status: 503});
      }
      seen.add(item.membership_id);
      items.push(item);
    }
  }
  if (items.length !== total) throw Object.assign(new Error('Storefront membership order is unavailable.'), {status: 503});
  return {orderVersion, total, items};
}

async function reloadStorefrontOrdering({conflict = false, saved = false} = {}) {
  if (!storefrontOrdering) return false;
  const state = storefrontOrdering;
  const verifyingSavedOrder = saved || state.savedUnverified === true;
  state.loading = true;
  state.unavailable = false;
  state.savedUnverified = verifyingSavedOrder;
  $('#storefront-ordering-list').replaceChildren(el('li', 'Loading the complete version-pinned manifest…'));
  setStorefrontOrderingStatus(verifyingSavedOrder
    ? 'The membership order was saved. Verifying the complete current manifest before editing is enabled…'
    : conflict
      ? 'The order changed. Discarding staged changes and reloading every manifest page…'
      : 'Loading every manifest page under one order version…');
  showStorefrontOrderingMode('loading');
  let result;
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        result = await fetchCompleteStorefrontOrderManifest(state.slug);
        break;
      } catch (error) {
        if (error?.status === 409 && attempt === 0) continue;
        throw error;
      }
    }
  } catch (error) {
    if (storefrontOrdering !== state) return false;
    state.loading = false;
    state.unavailable = true;
    if (verifyingSavedOrder) {
      state.savedUnverified = true;
      showStorefrontOrderingMode('unverified');
      setStorefrontOrderingStatus('The membership order was saved, but the complete current manifest could not be verified. Editing remains disabled until a fresh complete manifest succeeds.', true);
      return false;
    }
    state.savedUnverified = false;
    showStorefrontOrderingMode('ready');
    if (error?.status === 401 || error?.status === 403) {
      closeStorefrontOrdering({restoreFocus: false});
      announce('This session cannot read storefront membership order. No permission was added.', true);
      return false;
    }
    setStorefrontOrderingStatus(error?.status === 409
      ? 'The order kept changing while the complete manifest loaded. Close and try again.'
      : error?.status === 413
        ? 'This storefront has more than 5000 memberships, beyond the server complete-command limit. Nothing was truncated or saved.'
        : 'The complete storefront membership order is unavailable. Nothing was staged or saved.', true);
    return false;
  }
  if (storefrontOrdering !== state) return false;
  state.loading = false;
  state.orderVersion = result.orderVersion;
  state.items = [...result.items];
  state.originalIds = result.items.map((item) => item.membership_id);
  state.unavailable = false;
  state.savedUnverified = false;
  $('#storefront-ordering-note').value = '';
  $('#storefront-ordering-confirm').checked = false;
  renderStorefrontOrderingList();
  showStorefrontOrderingMode('ready');
  setStorefrontOrderingStatus(verifyingSavedOrder
    ? `The saved membership order is verified at version ${result.orderVersion}. The complete manifest is current.`
    : conflict
      ? 'The complete current manifest was reloaded. Review it before staging a new order.'
      : `Loaded all ${result.total} memberships at order version ${result.orderVersion}.`);
  return true;
}

async function openStorefrontOrdering(invoker) {
  if (publicationNavigationBlocked()) return;
  const slug = storefrontPreview.slug;
  if (!storefrontMembershipOrderPaths(slug)) return;
  storefrontOrdering = {slug, invoker, loading: true, unavailable: false, savedUnverified: false, items: [], originalIds: [], orderVersion: null};
  $('#storefront-ordering-store').textContent = `${storefrontLabel(slug)} · complete retained membership order`;
  $('#storefront-ordering-note').value = '';
  $('#storefront-ordering-confirm').checked = false;
  $('#storefront-ordering-dialog').showModal();
  await reloadStorefrontOrdering();
}

async function sendStorefrontOrdering({retry = false} = {}) {
  if (!storefrontOrdering || storefrontOrdering.loading || orderingAttempts.busy) return;
  let attempt = orderingAttempts.attempt;
  if (!retry) {
    if (!storefrontOrderingHasChanges()) {
      setStorefrontOrderingStatus('Move at least one membership before saving.', true);
      return;
    }
    const validation = validateStorefrontMembershipOrderingFields({
      note: $('#storefront-ordering-note').value,
      confirmed: $('#storefront-ordering-confirm').checked
    });
    if (!validation.valid) {
      setStorefrontOrderingStatus(validation.message, true);
      (validation.field === 'confirmation' ? $('#storefront-ordering-confirm') : $('#storefront-ordering-note')).focus();
      return;
    }
    const paths = storefrontMembershipOrderPaths(storefrontOrdering.slug);
    const body = createStorefrontMembershipOrderBody(
      storefrontOrdering.orderVersion,
      storefrontOrdering.items.map((item) => item.membership_id),
      uuid(),
      {note: validation.note}
    );
    if (!paths || !body) {
      setStorefrontOrderingStatus('The complete membership order is no longer valid. Close and reload it.', true);
      return;
    }
    attempt = {path: paths.command, body};
  }
  showStorefrontOrderingMode('busy');
  setStorefrontOrderingStatus(retry ? 'Retrying the exact same complete reorder request…' : 'Saving the complete storefront membership order…');
  const result = await orderingAttempts.submit(attempt);
  const disposition = storefrontMembershipOrderingResultDisposition(result.kind);
  if (!storefrontOrdering || disposition.mode === 'busy') return;
  if (disposition.mode === 'complete') {
    const refreshed = await reloadStorefrontOrdering({saved: true});
    if (refreshed) {
      setStorefrontOrderingStatus('Membership order saved and verified. The complete manifest and preview ranks were refreshed.');
      await loadStorefrontPreview();
    }
    return;
  }
  if (disposition.mode === 'ambiguous') {
    showStorefrontOrderingMode('ambiguous');
    setStorefrontOrderingStatus('The server result is unknown. Do not navigate or change the order. Retry the exact same request or explicitly abandon this attempt.', true);
    return;
  }
  if (result.status === 413) {
    storefrontOrdering.unavailable = true;
    showStorefrontOrderingMode('ready');
    setStorefrontOrderingStatus('The complete permutation exceeds the server request limit. Nothing was saved; do not submit a truncated order.', true);
    return;
  }
  if (disposition.mode === 'correction') {
    $('#storefront-ordering-confirm').checked = false;
    showStorefrontOrderingMode('ready');
    setStorefrontOrderingStatus('The reorder was not accepted. Correct the audit note and reconfirm; the next save will use a new request identifier.', true);
    $('#storefront-ordering-note').focus();
    return;
  }
  if (disposition.mode === 'refresh') {
    await reloadStorefrontOrdering({conflict: result.kind === 'conflict'});
    return;
  }
  if (disposition.mode === 'unauthorized') {
    closeStorefrontOrdering({restoreFocus: false});
    announce('This session cannot reorder storefront memberships. No permission or reviewer access was added.', true);
  }
}

async function loadStorefrontPreview() {
  if (publicationNavigationBlocked()) return;
  const slug = storefrontPreview.slug;
  const page = storefrontPreview.page;
  const request = previewRequests.start(slug, page);
  const status = $('#storefront-preview-status');
  $('#storefront-ordering-open').disabled = true;
  const path = slug === 'hebrew-jewish'
    ? '/api/admin/storefronts/hebrew-jewish/catalog-preview'
    : '/api/admin/storefronts/catholic-christian/catalog-preview';
  status.textContent = 'Loading catalog preview…';
  const result = await resolveStorefrontPreview(request, api(`${path}?page=${page}`, {signal: request.signal}));
  if (!request.current() || storefrontPreview.slug !== slug || storefrontPreview.page !== page) return;
  if (result.state === 'stale') return;
  if (result.state === 'error') {
    $('#storefront-preview-panel').replaceChildren();
    status.textContent = result.message;
    return;
  }
  const payload = result.payload;
  const orderAvailable = Number.isSafeInteger(payload.order_version) && payload.order_version >= 0
    && payload.owner_workflow_controls === true;
  $('#storefront-ordering-open').disabled = !orderAvailable;
  renderStorefrontPreview($('#storefront-preview-panel'), payload, {
    onCommand: openStorefrontCommand,
    onAuthor: openStorefrontAuthoring,
    onSeo: openStorefrontSeo,
    onLifecycle: openStorefrontLifecycle
  });
  const counts = payload.counts || {};
  status.textContent = payload.total
    ? `${payload.total} recorded memberships. Published ${counts.PUBLISHED || 0}. Draft ${counts.DRAFT || 0}. Unpublished ${counts.UNPUBLISHED || 0}.`
    : (payload.empty_state || 'No catalog memberships are recorded for this storefront.');
  $('#storefront-preview-summary').textContent = payload.total
    ? `Showing ${payload.showing_from}–${payload.showing_to} of ${payload.total}`
    : 'No catalog memberships are recorded for this storefront.';
  $('#storefront-preview-previous').disabled = payload.page <= 1;
  $('#storefront-preview-next').disabled = payload.page >= payload.pages;
}

function selectStorefrontPreview(slug) {
  if (publicationNavigationBlocked()) return;
  if (slug !== 'catholic-christian' && slug !== 'hebrew-jewish') return;
  if (storefrontOrdering) closeStorefrontOrdering({restoreFocus: false});
  storefrontPreview.slug = slug;
  storefrontPreview.page = 1;
  for (const tab of document.querySelectorAll('.storefront-tab')) {
    const selected = tab.dataset.storefrontSlug === slug;
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    tab.tabIndex = selected ? 0 : -1;
  }
  $('#storefront-preview-panel').setAttribute('aria-labelledby', slug === 'hebrew-jewish' ? 'storefront-tab-hebrew' : 'storefront-tab-catholic');
  void loadStorefrontPreview();
}

async function switchView(view) {
  if (storeOrderReviewNavigationBlocked()) return;
  if (storeOrderReview) closeStoreOrderReview({restoreFocus: false});
  if (publicationNavigationBlocked()) return;
  if (storefrontOrdering) closeStorefrontOrdering({restoreFocus: false});
  if (view !== 'artwork' && currentDirtyCards().length && !guardNavigation()) return;
  for (const node of document.querySelectorAll('.app-view')) node.hidden = node.id !== `${view}-view`;
  for (const tab of document.querySelectorAll('.nav-tab')) tab.classList.toggle('active', tab.dataset.view === view);
  if (view === 'settings') await loadSettings();
  if (view === 'orders') await loadOrders();
  if (view === 'storefront-preview') await loadStorefrontPreview();
}

$('#catalog-controls').addEventListener('submit', event => {
  event.preventDefault(); if (!guardNavigation()) return;
  cacheCurrent(); state.query = $('#catalog-search').value.trim(); state.filter = $('#status-filter').value; state.page = 1; void loadArtworks();
});
$('#status-filter').addEventListener('change', () => $('#catalog-controls').requestSubmit());
$('#add-artwork').addEventListener('click', addArtwork);
$('#save-all').addEventListener('click', () => void saveCards(currentDirtyCards()));
$('#previous-page').addEventListener('click', () => { if (guardNavigation()) { cacheCurrent(); state.page--; void loadArtworks(); } });
$('#next-page').addEventListener('click', () => { if (guardNavigation()) { cacheCurrent(); state.page++; void loadArtworks(); } });
$('#page-number').addEventListener('change', event => { const page = Number(event.target.value); if (Number.isSafeInteger(page) && page >= 1 && page <= Math.max(state.totalPages, ...[...state.cache.keys()].map(key => Number(key.split('\u0000').at(-1)) || 1)) && guardNavigation()) { cacheCurrent(); state.page = page; void loadArtworks(); } else event.target.value = state.page; });
$('#review-store-order').addEventListener('click', (event) => void openStoreOrderReview(event.currentTarget));
$('#discard-store-order').addEventListener('click', discardStagedStoreOrder);
$('#preview-store-order-fixture').addEventListener('click', (event) => openSyntheticStoreOrderReview(event.currentTarget));
$('#store-order-review-form').addEventListener('submit', (event) => { event.preventDefault(); void saveStoreOrder(); });
$('#store-order-review-confirm').addEventListener('change', () => {
  if (storeOrderReview) { storeOrderReview.status = ''; storeOrderReview.statusError = false; renderStoreOrderReview(); }
});
$('#store-order-review-discard').addEventListener('click', discardStagedStoreOrder);
$('#store-order-review-rebase').addEventListener('click', () => void rebaseStoreOrderReview());
$('#store-order-review-cancel').addEventListener('click', () => closeStoreOrderReview());
$('#store-order-review-close').addEventListener('click', () => closeStoreOrderReview());
$('#store-order-review-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  closeStoreOrderReview();
});
$('#store-order-review-dialog').addEventListener('click', (event) => {
  if (event.target === $('#store-order-review-dialog')) closeStoreOrderReview();
});
$('#close-preview').addEventListener('click', () => $('#preview-dialog').close());
$('#preview-dialog').addEventListener('click', event => { if (event.target === $('#preview-dialog')) $('#preview-dialog').close(); });
$('#settings-form').addEventListener('submit', saveSettings);
$('#settings-form').addEventListener('input', () => { $('#settings-save-state').textContent = 'Unsaved'; $('#settings-save-state').dataset.state = 'unsaved'; });
$('#add-packing-profile').addEventListener('click', () => { state.packingProfiles.push({id: uuid(), label: '', length: '', width: '', height: '', weight: '', units: 'in_lb'}); renderPackingProfiles(); });
$('#previous-orders').addEventListener('click', () => { state.ordersPage--; void loadOrders(); });
$('#next-orders').addEventListener('click', () => { state.ordersPage++; void loadOrders(); });
$('#return-review-refresh')?.addEventListener('click', () => { void loadReturnReviews(); });
$('#support-case-refresh')?.addEventListener('click', () => { void loadSupportCases(); });
$('#staff-order-refresh')?.addEventListener('click', () => { void loadStaffOrders(); });
$('#staff-order-export')?.addEventListener('click', () => { void exportStaffOrders(); });
$('#staff-order-storefront')?.addEventListener('change', () => { void loadStaffOrders(); });
$('#order-review-close').addEventListener('click', closeOrderReview);
$('#order-review-back').addEventListener('click', closeOrderReview);
$('#order-review-intent-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = $('#order-review-intent-status');
  if (!activeOrderReview) {
    status.className = 'message error';
    status.textContent = 'Open an order before recording a review intent.';
    return;
  }
  const result = createLocalReviewIntent({
    orderNumber: activeOrderReview.orderNumber,
    kind: form.elements.intent_type.value,
    note: form.elements.intent_note.value,
    confirmed: form.elements.intent_confirm.checked,
  });
  if (!result.valid) {
    status.className = 'message error';
    status.textContent = result.message;
    form.elements[result.field]?.focus();
    return;
  }
  localOrderReviewIntents.set(activeOrderReview.id, result.intent);
  status.className = 'message notice order-review-intent-recorded';
  status.textContent = 'Local review intent recorded for this browser view. Nothing was sent, persisted, authorized or executed.';
});
$('#order-review-dialog').addEventListener('close', () => {
  activeOrderReview = null;
  if (orderReviewInvoker?.isConnected) orderReviewInvoker.focus();
  orderReviewInvoker = null;
});
$('#order-review-dialog').addEventListener('click', (event) => {
  if (event.target === $('#order-review-dialog')) closeOrderReview();
});
for (const tab of document.querySelectorAll('.nav-tab')) tab.addEventListener('click', () => void switchView(tab.dataset.view));
for (const tab of document.querySelectorAll('.storefront-tab')) tab.addEventListener('click', () => selectStorefrontPreview(tab.dataset.storefrontSlug));
document.querySelector('#storefront-preview-view [role="tablist"]')?.addEventListener('keydown', (event) => {
  if (publicationNavigationBlocked()) { event.preventDefault(); return; }
  const tablist = event.currentTarget;
  const next = activateStorefrontTabKey([...tablist.querySelectorAll('[role="tab"]')], event.key);
  if (!next) return;
  event.preventDefault();
  selectStorefrontPreview(next.dataset.storefrontSlug);
});
$('#storefront-preview-refresh').addEventListener('click', () => void loadStorefrontPreview());
$('#storefront-preview-previous').addEventListener('click', () => { if (!publicationNavigationBlocked() && storefrontPreview.page > 1) { storefrontPreview.page -= 1; void loadStorefrontPreview(); } });
$('#storefront-preview-next').addEventListener('click', () => { if (!publicationNavigationBlocked()) { storefrontPreview.page += 1; void loadStorefrontPreview(); } });
$('#storefront-ordering-open').addEventListener('click', (event) => void openStorefrontOrdering(event.currentTarget));
$('#storefront-ordering-form').addEventListener('submit', (event) => { event.preventDefault(); void sendStorefrontOrdering(); });
$('#storefront-ordering-cancel').addEventListener('click', () => {
  if (!storefrontOrdering?.loading && !orderingAttempts.busy && !orderingAttempts.ambiguous) closeStorefrontOrdering();
});
$('#storefront-ordering-retry').addEventListener('click', () => void sendStorefrontOrdering({retry: true}));
$('#storefront-ordering-reload').addEventListener('click', async () => {
  if (!storefrontOrdering?.savedUnverified || storefrontOrdering.loading || orderingAttempts.busy || orderingAttempts.ambiguous) return;
  const refreshed = await reloadStorefrontOrdering({saved: true});
  if (refreshed) await loadStorefrontPreview();
});
$('#storefront-ordering-abandon').addEventListener('click', () => {
  if (orderingAttempts.busy || !orderingAttempts.ambiguous) return;
  const slug = storefrontOrdering?.slug;
  closeStorefrontOrdering({restoreFocus: false});
  if (slug === storefrontPreview.slug) void loadStorefrontPreview();
  announce('The unresolved membership-order attempt was explicitly abandoned. The preview is being refreshed before another reorder.', true);
});
$('#storefront-ordering-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  if (!storefrontOrdering?.loading && !orderingAttempts.busy && !orderingAttempts.ambiguous) closeStorefrontOrdering();
});
$('#storefront-ordering-dialog').addEventListener('click', (event) => {
  if (event.target !== $('#storefront-ordering-dialog')) return;
  event.preventDefault();
  if (!storefrontOrdering?.loading && !orderingAttempts.busy && !orderingAttempts.ambiguous) closeStorefrontOrdering();
});
$('#storefront-authoring-direction').addEventListener('change', applyStorefrontAuthoringContentDirection);
$('#storefront-authoring-form').addEventListener('submit', (event) => { event.preventDefault(); void sendStorefrontAuthoring(); });
$('#storefront-authoring-cancel').addEventListener('click', () => {
  if (!authoringAttempts.busy && !authoringAttempts.ambiguous) closeStorefrontAuthoring();
});
$('#storefront-authoring-retry').addEventListener('click', () => void sendStorefrontAuthoring({retry: true}));
$('#storefront-authoring-abandon').addEventListener('click', () => {
  if (authoringAttempts.busy || !authoringAttempts.ambiguous) return;
  void refreshStorefrontAfterAuthoring('The unresolved authoring attempt was explicitly abandoned. Review the refreshed preview before another save.', true);
});
$('#storefront-authoring-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  if (!authoringAttempts.busy && !authoringAttempts.ambiguous) closeStorefrontAuthoring();
});
$('#storefront-authoring-dialog').addEventListener('click', (event) => {
  if (event.target !== $('#storefront-authoring-dialog')) return;
  event.preventDefault();
  if (!authoringAttempts.busy && !authoringAttempts.ambiguous) closeStorefrontAuthoring();
});
for (const selector of ['#storefront-seo-title', '#storefront-seo-description']) {
  $(selector).addEventListener('input', () => updateStorefrontSeoPreview({resetConfirmation: true}));
}
$('#storefront-seo-note').addEventListener('input', () => { $('#storefront-seo-confirm').checked = false; });
$('#storefront-seo-form').addEventListener('submit', (event) => { event.preventDefault(); void sendStorefrontSeo(); });
$('#storefront-seo-cancel').addEventListener('click', () => {
  if (!seoAttempts.busy && !seoAttempts.ambiguous) closeStorefrontSeo();
});
$('#storefront-seo-retry').addEventListener('click', () => void sendStorefrontSeo({retry: true}));
$('#storefront-seo-abandon').addEventListener('click', () => {
  if (seoAttempts.busy || !seoAttempts.ambiguous) return;
  void refreshStorefrontAfterSeo('The unresolved SEO attempt was explicitly abandoned. Review the refreshed preview before another save.', true);
});
$('#storefront-seo-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  if (!seoAttempts.busy && !seoAttempts.ambiguous) closeStorefrontSeo();
});
$('#storefront-seo-dialog').addEventListener('click', (event) => {
  if (event.target !== $('#storefront-seo-dialog')) return;
  event.preventDefault();
  if (!seoAttempts.busy && !seoAttempts.ambiguous) closeStorefrontSeo();
});
$('#storefront-command-form').addEventListener('submit', (event) => { event.preventDefault(); void sendStorefrontCommand(); });
$('#storefront-command-cancel').addEventListener('click', () => { if (!publicationNavigationBlocked()) closeStorefrontCommand(); });
$('#storefront-command-retry').addEventListener('click', () => void sendStorefrontCommand({retry: true}));
$('#storefront-command-abandon').addEventListener('click', () => {
  if (publicationAttempts.busy || !publicationAttempts.ambiguous) return;
  void refreshStorefrontAfterCommand('The unresolved attempt was explicitly abandoned. Review the refreshed preview before another action.', true);
});
$('#storefront-command-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  if (!publicationNavigationBlocked()) closeStorefrontCommand();
});
$('#storefront-command-dialog').addEventListener('click', (event) => {
  if (event.target !== $('#storefront-command-dialog')) return;
  event.preventDefault();
  if (!publicationNavigationBlocked()) closeStorefrontCommand();
});
$('#storefront-lifecycle-form').addEventListener('submit', (event) => { event.preventDefault(); void sendStorefrontLifecycle(); });
$('#storefront-lifecycle-cancel').addEventListener('click', () => {
  if (!lifecycleAttempts.busy && !lifecycleAttempts.ambiguous) closeStorefrontLifecycle();
});
$('#storefront-lifecycle-retry').addEventListener('click', () => void sendStorefrontLifecycle({retry: true}));
$('#storefront-lifecycle-abandon').addEventListener('click', () => {
  if (lifecycleAttempts.busy || !lifecycleAttempts.ambiguous) return;
  void refreshStorefrontAfterLifecycle('The unresolved lifecycle attempt was explicitly abandoned. Review the refreshed preview before another action.', true);
});
$('#storefront-lifecycle-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  if (!lifecycleAttempts.busy && !lifecycleAttempts.ambiguous) closeStorefrontLifecycle();
});
$('#storefront-lifecycle-dialog').addEventListener('click', (event) => {
  if (event.target !== $('#storefront-lifecycle-dialog')) return;
  event.preventDefault();
  if (!lifecycleAttempts.busy && !lifecycleAttempts.ambiguous) closeStorefrontLifecycle();
});
$('#sign-out').addEventListener('click', async () => {
  if (storeOrderReviewNavigationBlocked()) return;
  if (publicationNavigationBlocked()) return;
  state.stagedMoves.clear();
  closeStoreOrderReview({restoreFocus: false, force: true});
  try { await getAuth()?.signOut(); } finally { location.reload(); }
});
window.addEventListener('beforeunload', event => {
  if (hasDirtyCards() || publicationNavigationBlocked() || state.stagedMoves.size || storeOrderReviewLoading || storeOrderReviewNavigationBlocked()) { event.preventDefault(); event.returnValue = ''; }
});

void Promise.all([loadSettings(), loadArtworks()]);

