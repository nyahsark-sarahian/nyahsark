export const PHONE_PREVIEW_STORAGE_KEY = 'nyahsark.rosary.phone-preview.v1';
export const PHONE_PREVIEW_FIXTURE_VERSION = 'rosary-phone-preview/2026-12-14.v1';

const MAX_OPERATION_IDS = 24;
const OPERATION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/;
const TRANSITIONS = new Set(['gentle', 'still']);

export const PHONE_PREVIEW_PRESETS = Object.freeze([
  Object.freeze({id: 'pure-white', label: 'Pure white', color: '#ffffff'}),
  Object.freeze({id: 'marian-blue', label: 'Marian blue', color: '#9fc4ef'}),
  Object.freeze({id: 'warm-glow', label: 'Warm glow', color: '#f6dca6'}),
  Object.freeze({id: 'custom', label: 'Custom', color: '#d0afe1'})
]);

const PRESET_IDS = new Set(PHONE_PREVIEW_PRESETS.map((preset) => preset.id));

function boundedPercent(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(100, Math.round(number / 10) * 10));
}

function previewSignature(value) {
  return JSON.stringify([
    value.presetId,
    value.brightness,
    value.transition,
    value.followPrayer,
    value.musicVolume,
    value.prayerVoiceVolume,
    value.lowerMusicDuringPrayer
  ]);
}

function safeOperations(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.flatMap((item) => {
    const id = String(item?.id || '').trim();
    const signature = String(item?.signature || '');
    if (!OPERATION_ID.test(id) || !signature || signature.length > 512 || seen.has(id)) return [];
    seen.add(id);
    return [{id, signature}];
  }).slice(-MAX_OPERATION_IDS);
}

export function defaultPhonePreview() {
  return {
    version: 1,
    revision: 0,
    presetId: 'pure-white',
    brightness: 40,
    transition: 'gentle',
    followPrayer: false,
    musicVolume: 30,
    prayerVoiceVolume: 80,
    lowerMusicDuringPrayer: true,
    appliedOperations: []
  };
}

export function sanitizePhonePreview(value) {
  const fallback = defaultPhonePreview();
  if (!value || value.version !== 1 || typeof value !== 'object' || Array.isArray(value)) return fallback;
  return {
    version: 1,
    revision: Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(Number(value.revision) || 0))),
    presetId: PRESET_IDS.has(value.presetId) ? value.presetId : fallback.presetId,
    brightness: boundedPercent(value.brightness, fallback.brightness),
    transition: TRANSITIONS.has(value.transition) ? value.transition : fallback.transition,
    followPrayer: value.followPrayer === true,
    musicVolume: boundedPercent(value.musicVolume, fallback.musicVolume),
    prayerVoiceVolume: boundedPercent(value.prayerVoiceVolume, fallback.prayerVoiceVolume),
    lowerMusicDuringPrayer: value.lowerMusicDuringPrayer !== false,
    appliedOperations: safeOperations(value.appliedOperations)
  };
}

export function clonePhonePreview(value) {
  const safe = sanitizePhonePreview(value);
  return {...safe, appliedOperations: safe.appliedOperations.map((operation) => ({...operation}))};
}

export function updatePhonePreviewDraft(value, name, nextValue) {
  const preview = clonePhonePreview(value);
  if (name === 'presetId' && PRESET_IDS.has(nextValue)) preview.presetId = nextValue;
  else if (name === 'brightness') preview.brightness = boundedPercent(nextValue, preview.brightness);
  else if (name === 'transition' && TRANSITIONS.has(nextValue)) preview.transition = nextValue;
  else if (name === 'followPrayer') preview.followPrayer = nextValue === true;
  else if (name === 'musicVolume') preview.musicVolume = boundedPercent(nextValue, preview.musicVolume);
  else if (name === 'prayerVoiceVolume') preview.prayerVoiceVolume = boundedPercent(nextValue, preview.prayerVoiceVolume);
  else if (name === 'lowerMusicDuringPrayer') preview.lowerMusicDuringPrayer = nextValue === true;
  return preview;
}

export function commitPhonePreview(value, operationId) {
  const preview = clonePhonePreview(value);
  const normalizedId = String(operationId || '').trim();
  if (!OPERATION_ID.test(normalizedId)) throw new Error('A bounded local preview operation identifier is required');
  const signature = previewSignature(preview);
  const existing = preview.appliedOperations.find((operation) => operation.id === normalizedId);
  if (existing && existing.signature !== signature) throw new Error('This local preview operation identifier conflicts with different settings');
  if (existing) return {preview, duplicate: true};
  preview.revision += 1;
  preview.appliedOperations = [...preview.appliedOperations, {id: normalizedId, signature}].slice(-MAX_OPERATION_IDS);
  return {preview, duplicate: false};
}

export function projectPhonePreview(value, {reducedMotion = false} = {}) {
  const preview = clonePhonePreview(value);
  const selectedPreset = PHONE_PREVIEW_PRESETS.find((preset) => preset.id === preview.presetId) || PHONE_PREVIEW_PRESETS[0];
  return {
    fixtureVersion: PHONE_PREVIEW_FIXTURE_VERSION,
    revision: preview.revision,
    savedLocally: preview.revision > 0,
    presetId: preview.presetId,
    brightness: preview.brightness,
    transition: preview.transition,
    effectiveTransition: reducedMotion ? 'still' : preview.transition,
    followPrayer: preview.followPrayer,
    musicVolume: preview.musicVolume,
    prayerVoiceVolume: preview.prayerVoiceVolume,
    lowerMusicDuringPrayer: preview.lowerMusicDuringPrayer,
    presets: PHONE_PREVIEW_PRESETS.map((preset) => ({...preset})),
    selectedPreset: {...selectedPreset},
    capabilities: {
      source: 'LOCAL_FIXTURE',
      phonePreviewOnly: true,
      deviceRegistrationAvailable: false,
      hardwareCommandAvailable: false,
      physicalLightOutputAvailable: false,
      lightResponseToMusicAvailable: false,
      licensedAudioAvailable: false,
      audioPlaybackAvailable: false,
      microphoneAvailable: false,
      networkRequired: false,
      externalAction: false
    }
  };
}
