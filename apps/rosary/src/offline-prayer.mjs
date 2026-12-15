import {DECADE_TITLES, MYSTERIES, TOTAL_BEADS, describeBead} from './shell.mjs';
import {
  PHONE_PREVIEW_STORAGE_KEY,
  clonePhonePreview,
  commitPhonePreview,
  defaultPhonePreview,
  projectPhonePreview,
  sanitizePhonePreview,
  updatePhonePreviewDraft
} from './phone-preview.mjs';

export const ROSARY_STORAGE_KEY = 'nyahsark.rosary.offline.v1';
export const ROSARY_SCHEMA_VERSION = 1;

const MAX_HISTORY_ITEMS = 20;
const MAX_OPERATION_IDS = 40;

const PRAYER_COPY = {
  'Sign of the Cross': 'Begin with the Sign of the Cross and place yourself in the presence of God.',
  'Our Father': 'Our Father, who art in heaven, hallowed be thy name.',
  'Hail Mary': 'Hail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus.',
  'Glory Be': 'Glory be to the Father, and to the Son, and to the Holy Spirit.'
};

function defaultModel() {
  return {
    version: ROSARY_SCHEMA_VERSION,
    onboardingComplete: false,
    profile: {mode: 'guest', displayName: 'Friend'},
    preferences: {largeText: false, reducedMotion: false},
    selectedMystery: 'Joyful',
    activePrayer: null,
    history: []
  };
}

function asBoolean(value) {
  return value === true;
}

function asIsoDate(value) {
  if (typeof value !== 'string') return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

function sanitizeProfile(value) {
  const displayName = String(value?.displayName || 'Friend').trim().slice(0, 48) || 'Friend';
  return {mode: 'guest', displayName};
}

function sanitizePrayer(value) {
  if (!value || typeof value !== 'object') return null;
  const id = String(value.id || '').trim().slice(0, 100);
  if (!id) return null;
  const mystery = MYSTERIES.includes(value.mystery) ? value.mystery : 'Joyful';
  const status = ['active', 'paused', 'completed'].includes(value.status) ? value.status : 'paused';
  const stepIndex = Math.max(0, Math.min(TOTAL_BEADS - 1, Number(value.stepIndex) || 0));
  return {
    id,
    mystery,
    stepIndex,
    status,
    revision: Math.max(0, Number(value.revision) || 0),
    startedAt: asIsoDate(value.startedAt) || new Date(0).toISOString(),
    updatedAt: asIsoDate(value.updatedAt) || new Date(0).toISOString(),
    completedAt: asIsoDate(value.completedAt),
    appliedOperationIds: Array.isArray(value.appliedOperationIds)
      ? value.appliedOperationIds.map((item) => String(item)).filter(Boolean).slice(-MAX_OPERATION_IDS)
      : []
  };
}

function sanitizeHistory(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.flatMap((item) => {
    const id = String(item?.id || '').trim().slice(0, 100);
    if (!id || seen.has(id)) return [];
    seen.add(id);
    return [{
      id,
      mystery: MYSTERIES.includes(item?.mystery) ? item.mystery : 'Joyful',
      startedAt: asIsoDate(item?.startedAt) || new Date(0).toISOString(),
      completedAt: asIsoDate(item?.completedAt) || new Date(0).toISOString(),
      stepCount: TOTAL_BEADS
    }];
  }).slice(-MAX_HISTORY_ITEMS);
}

function sanitizeModel(value) {
  if (!value || value.version !== ROSARY_SCHEMA_VERSION) return defaultModel();
  return {
    version: ROSARY_SCHEMA_VERSION,
    onboardingComplete: asBoolean(value.onboardingComplete),
    profile: sanitizeProfile(value.profile),
    preferences: {
      largeText: asBoolean(value.preferences?.largeText),
      reducedMotion: asBoolean(value.preferences?.reducedMotion)
    },
    selectedMystery: MYSTERIES.includes(value.selectedMystery) ? value.selectedMystery : 'Joyful',
    activePrayer: sanitizePrayer(value.activePrayer),
    history: sanitizeHistory(value.history)
  };
}

function requireStorage(storage) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
    throw new Error('A key-value storage adapter with getItem and setItem is required');
  }
}

function operationWasApplied(prayer, operationId) {
  return Boolean(operationId) && prayer.appliedOperationIds.includes(operationId);
}

function recordOperation(prayer, operationId) {
  if (!operationId) return;
  prayer.appliedOperationIds = [...prayer.appliedOperationIds, operationId].slice(-MAX_OPERATION_IDS);
}

function prayerStep(prayer) {
  if (!prayer) return null;
  const guide = describeBead(prayer.stepIndex, prayer.mystery);
  const ordinal = ['INTRODUCTORY', 'FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH'][guide.decade] || 'FIFTH';
  const hailMaryNumber = guide.prayerName === 'Hail Mary' && guide.decade > 0
    ? Math.max(1, Math.min(10, guide.positionInDecade))
    : null;
  const completedDots = hailMaryNumber ?? Math.max(0, Math.min(10, guide.positionInDecade || 0));
  return {
    ...guide,
    eyebrow: guide.decade > 0
      ? `${ordinal} ${prayer.mystery.toUpperCase()} MYSTERY`
      : `${prayer.mystery.toUpperCase()} ROSARY`,
    title: guide.decade > 0 ? guide.mysteryTitle : 'Opening prayers',
    text: PRAYER_COPY[guide.prayerName] || 'Continue the prayer at a comfortable pace.',
    hailMaryNumber,
    completedDots,
    progressLabel: hailMaryNumber
      ? `Hail Mary ${hailMaryNumber} of 10 · step ${prayer.stepIndex + 1} of ${TOTAL_BEADS}`
      : `Step ${prayer.stepIndex + 1} of ${TOTAL_BEADS}`
  };
}

function defaultIdFactory(now) {
  return `local-rosary-${Number(now()).toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createMemoryPrayerStorage(seed = {}) {
  const values = new Map(Object.entries(seed));
  return {
    async getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    async setItem(key, value) {
      values.set(key, String(value));
    },
    async removeItem(key) {
      values.delete(key);
    },
    dump() {
      return Object.fromEntries(values);
    }
  };
}

export function createOfflinePrayerExperience({storage, now = () => Date.now(), idFactory} = {}) {
  requireStorage(storage);
  const makeId = idFactory || (() => defaultIdFactory(now));
  let model = defaultModel();
  let route = 'loading';
  let status = 'Loading prayer progress saved on this device…';
  let error = null;
  let optionsReturnRoute = 'home';
  let optionsBackup = null;
  let phonePreview = defaultPhonePreview();
  let phonePreviewBackup = null;

  function isoNow() {
    const value = now();
    const date = value instanceof Date ? value : new Date(value);
    return Number.isFinite(date.getTime()) ? date.toISOString() : new Date().toISOString();
  }

  function view() {
    const activePrayer = model.activePrayer ? {...model.activePrayer, appliedOperationIds: [...model.activePrayer.appliedOperationIds]} : null;
    const canResume = Boolean(activePrayer && activePrayer.status !== 'completed');
    return {
      route,
      status,
      error,
      schemaVersion: model.version,
      onboardingComplete: model.onboardingComplete,
      profile: {...model.profile},
      preferences: {...model.preferences},
      mysteries: [...MYSTERIES],
      selectedMystery: model.selectedMystery,
      mysteryPreviewTitle: DECADE_TITLES[model.selectedMystery]?.[0] || model.selectedMystery,
      activePrayer,
      prayerStep: prayerStep(activePrayer),
      totalSteps: TOTAL_BEADS,
      canResume,
      history: model.history.map((item) => ({...item})),
      phoneProgress: activePrayer ? {
        currentStep: activePrayer.stepIndex + 1,
        totalSteps: TOTAL_BEADS,
        savedLocally: true
      } : null,
      hardwareProgress: null,
      hardware: {
        available: false,
        connected: false,
        controlled: false,
        reason: 'Phone prayer only. No live rosary hardware is connected or controlled.'
      },
      phonePreview: projectPhonePreview(phonePreview, {reducedMotion: model.preferences.reducedMotion})
    };
  }

  async function persist() {
    await storage.setItem(ROSARY_STORAGE_KEY, JSON.stringify(model));
  }

  async function persistPhonePreview(nextPreview) {
    await storage.setItem(PHONE_PREVIEW_STORAGE_KEY, JSON.stringify(nextPreview));
  }

  function navigate(nextRoute, nextStatus = status) {
    route = nextRoute;
    status = nextStatus;
    error = null;
    return view();
  }

  function requirePrayer() {
    if (!model.activePrayer || model.activePrayer.status === 'completed') {
      throw new Error('Start a guided rosary before changing prayer progress');
    }
    return model.activePrayer;
  }

  async function hydrate() {
    try {
      const raw = await storage.getItem(ROSARY_STORAGE_KEY);
      model = raw ? sanitizeModel(JSON.parse(raw)) : defaultModel();
      route = model.onboardingComplete ? 'home' : 'welcome';
      status = model.activePrayer && model.activePrayer.status !== 'completed'
        ? 'Saved prayer ready to resume.'
        : 'Prayer is ready without an account or network.';
      error = null;
    } catch {
      model = defaultModel();
      route = 'welcome';
      status = 'A fresh local prayer space is ready.';
      error = 'Saved prayer progress could not be read. No account or network data was affected.';
    }
    try {
      const rawPreview = await storage.getItem(PHONE_PREVIEW_STORAGE_KEY);
      phonePreview = rawPreview ? sanitizePhonePreview(JSON.parse(rawPreview)) : defaultPhonePreview();
    } catch {
      phonePreview = defaultPhonePreview();
      error ||= 'Saved phone preview settings could not be read. No prayer progress or physical device was affected.';
    }
    phonePreviewBackup = null;
    return view();
  }

  function openComfortSetup() {
    return navigate('comfort', 'Choose the reading comfort settings that work for you.');
  }

  function openWelcome() {
    return navigate('welcome', 'Prayer is ready without an account or network.');
  }

  function openSignInInfo() {
    return navigate('sign-in-info', 'Prayer remains available without member sign-in.');
  }

  function setPreferenceDraft(name, value) {
    if (!['largeText', 'reducedMotion'].includes(name)) return view();
    model.preferences = {...model.preferences, [name]: Boolean(value)};
    return view();
  }

  async function continueAsGuest({fromComfort = false} = {}) {
    model.onboardingComplete = true;
    model.profile = {mode: 'guest', displayName: 'Friend'};
    await persist();
    return navigate('home', fromComfort
      ? 'Comfort settings saved on this device.'
      : 'Guest prayer is ready. No account or network is required.');
  }

  function openHome() {
    return navigate('home', model.activePrayer && model.activePrayer.status !== 'completed'
      ? 'Saved prayer ready to resume.'
      : 'Prayer is ready without an account or network.');
  }

  function openMysteryPicker() {
    return navigate('mystery', 'Choose a mystery for this guided rosary.');
  }

  function selectMystery(name) {
    if (MYSTERIES.includes(name)) model.selectedMystery = name;
    return view();
  }

  async function confirmMystery() {
    await persist();
    return navigate('before-prayer', `${model.selectedMystery} mysteries selected.`);
  }

  async function startPrayer() {
    const timestamp = isoNow();
    model.activePrayer = {
      id: String(makeId()),
      mystery: model.selectedMystery,
      stepIndex: 0,
      status: 'active',
      revision: 0,
      startedAt: timestamp,
      updatedAt: timestamp,
      completedAt: null,
      appliedOperationIds: []
    };
    await persist();
    return navigate('prayer', 'Guided rosary started. Progress is saved locally.');
  }

  async function resumePrayer() {
    const prayer = requirePrayer();
    prayer.status = 'active';
    prayer.updatedAt = isoNow();
    prayer.revision += 1;
    await persist();
    return navigate('prayer', 'Saved prayer resumed.');
  }

  async function pausePrayer() {
    const prayer = requirePrayer();
    prayer.status = 'paused';
    prayer.updatedAt = isoNow();
    prayer.revision += 1;
    await persist();
    return navigate('paused', 'Prayer paused and saved on this device.');
  }

  function openOptions() {
    optionsReturnRoute = model.activePrayer?.status === 'paused' ? 'paused' : 'prayer';
    optionsBackup = {...model.preferences};
    return navigate('options', 'Adjust reading comfort for this device.');
  }

  async function saveOptions() {
    await persist();
    optionsBackup = null;
    return navigate(optionsReturnRoute, 'Prayer options saved on this device.');
  }

  function cancelOptions() {
    if (optionsBackup) model.preferences = optionsBackup;
    optionsBackup = null;
    return navigate(optionsReturnRoute);
  }

  function openLightPreview() {
    phonePreviewBackup ||= clonePhonePreview(phonePreview);
    return navigate('light-preview', 'Adjust a phone-only visual preview. No physical rosary is connected or controlled.');
  }

  function openAtmospherePreview() {
    phonePreviewBackup ||= clonePhonePreview(phonePreview);
    return navigate('atmosphere-preview', 'Audio is unavailable; these local preferences do not start playback.');
  }

  function setPhonePreviewDraft(name, value) {
    phonePreview = updatePhonePreviewDraft(phonePreview, name, value);
    status = 'Preview changed only on this phone. Save to keep the local preference.';
    error = null;
    return view();
  }

  async function savePhonePreview(operationId, destination = 'home') {
    const result = commitPhonePreview(phonePreview, operationId);
    if (!result.duplicate) await persistPhonePreview(result.preview);
    phonePreview = result.preview;
    phonePreviewBackup = null;
    return navigate(destination, result.duplicate
      ? 'This local preview save was already applied once.'
      : 'Phone-only preview preferences saved locally. No hardware or audio action occurred.');
  }

  function returnToLightPreview() {
    return navigate('light-preview', 'Phone-only light preview remains local and editable.');
  }

  function cancelPhonePreview() {
    if (phonePreviewBackup) phonePreview = phonePreviewBackup;
    phonePreviewBackup = null;
    return navigate('home', 'Unsaved phone preview changes were discarded.');
  }

  function finalizePrayer(prayer) {
    const completedAt = isoNow();
    prayer.status = 'completed';
    prayer.stepIndex = TOTAL_BEADS - 1;
    prayer.updatedAt = completedAt;
    prayer.completedAt = prayer.completedAt || completedAt;
    if (!model.history.some((item) => item.id === prayer.id)) {
      model.history = [...model.history, {
        id: prayer.id,
        mystery: prayer.mystery,
        startedAt: prayer.startedAt,
        completedAt: prayer.completedAt,
        stepCount: TOTAL_BEADS
      }].slice(-MAX_HISTORY_ITEMS);
    }
  }

  async function advancePrayer(operationId) {
    const prayer = requirePrayer();
    if (operationWasApplied(prayer, operationId)) return view();
    recordOperation(prayer, operationId);
    prayer.revision += 1;
    prayer.updatedAt = isoNow();
    if (prayer.stepIndex >= TOTAL_BEADS - 1) {
      finalizePrayer(prayer);
      await persist();
      return navigate('complete', 'Rosary completed. The local history was updated once.');
    }
    prayer.stepIndex += 1;
    await persist();
    return navigate('prayer', 'Prayer progress saved locally.');
  }

  async function previousPrayer(operationId) {
    const prayer = requirePrayer();
    if (operationWasApplied(prayer, operationId)) return view();
    recordOperation(prayer, operationId);
    prayer.stepIndex = Math.max(0, prayer.stepIndex - 1);
    prayer.updatedAt = isoNow();
    prayer.revision += 1;
    await persist();
    return navigate('prayer', 'Previous prayer restored. Progress saved locally.');
  }

  async function completePrayer(operationId) {
    if (model.activePrayer?.status === 'completed') return navigate('complete');
    const prayer = requirePrayer();
    if (operationWasApplied(prayer, operationId)) return view();
    recordOperation(prayer, operationId);
    prayer.revision += 1;
    finalizePrayer(prayer);
    await persist();
    return navigate('complete', 'Rosary completed. The local history was updated once.');
  }

  return {
    getView: view,
    hydrate,
    openWelcome,
    openComfortSetup,
    openSignInInfo,
    setPreferenceDraft,
    continueAsGuest,
    openHome,
    openMysteryPicker,
    selectMystery,
    confirmMystery,
    startPrayer,
    resumePrayer,
    pausePrayer,
    openOptions,
    saveOptions,
    cancelOptions,
    openLightPreview,
    openAtmospherePreview,
    setPhonePreviewDraft,
    savePhonePreview,
    returnToLightPreview,
    cancelPhonePreview,
    advancePrayer,
    previousPrayer,
    completePrayer
  };
}
