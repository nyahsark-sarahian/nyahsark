import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {
  PHONE_PREVIEW_FIXTURE_VERSION,
  PHONE_PREVIEW_STORAGE_KEY,
  commitPhonePreview,
  defaultPhonePreview,
  projectPhonePreview,
  sanitizePhonePreview,
  updatePhonePreviewDraft
} from '../src/phone-preview.mjs';
import {createMemoryPrayerStorage, createOfflinePrayerExperience} from '../src/offline-prayer.mjs';

function experience(storage) {
  let operation = 0;
  return createOfflinePrayerExperience({
    storage,
    now: () => Date.parse('2026-12-14T15:00:00.000Z') + operation * 1000,
    idFactory: () => `preview-prayer-${++operation}`
  });
}

test('T-ROS-06 capability projection is phone-only and cannot operate hardware, audio, or network', () => {
  const projection = projectPhonePreview(defaultPhonePreview());
  assert.equal(projection.fixtureVersion, PHONE_PREVIEW_FIXTURE_VERSION);
  assert.equal(projection.capabilities.source, 'LOCAL_FIXTURE');
  assert.equal(projection.capabilities.phonePreviewOnly, true);
  assert.equal(projection.capabilities.hardwareCommandAvailable, false);
  assert.equal(projection.capabilities.physicalLightOutputAvailable, false);
  assert.equal(projection.capabilities.audioPlaybackAvailable, false);
  assert.equal(projection.capabilities.networkRequired, false);
  assert.equal(projection.capabilities.externalAction, false);
  assert.equal('deviceId' in projection, false);
  assert.equal('command' in projection, false);
});

test('T-ROS-06 defaults match the proposed RC23 phone preview without implying an approved mystery color', () => {
  const projection = projectPhonePreview(defaultPhonePreview());
  assert.equal(projection.presetId, 'pure-white');
  assert.equal(projection.brightness, 40);
  assert.equal(projection.effectiveTransition, 'gentle');
  assert.equal(projection.followPrayer, false);
  assert.deepEqual(projection.presets.map(({id}) => id), ['pure-white', 'marian-blue', 'warm-glow', 'custom']);
});

test('T-ROS-06 preview draft bounds values and strips unknown or authority-shaped fields', () => {
  const hostile = sanitizePhonePreview({
    version: 1,
    revision: 3,
    presetId: 'infrared-command',
    brightness: 407,
    transition: 'flash',
    followPrayer: 'yes',
    deviceId: 'ROSARY-LIVE-001',
    operation: {capability: 'light.write'},
    appliedOperations: [{id: '../bad', signature: 'x'}]
  });
  assert.equal(hostile.presetId, 'pure-white');
  assert.equal(hostile.brightness, 100);
  assert.equal(hostile.transition, 'gentle');
  assert.equal(hostile.followPrayer, false);
  assert.equal('deviceId' in hostile, false);
  assert.equal('operation' in hostile, false);
  assert.deepEqual(hostile.appliedOperations, []);
});

test('T-ROS-06 save is idempotent for one payload and conflicting reuse is rejected', () => {
  const selected = updatePhonePreviewDraft(defaultPhonePreview(), 'presetId', 'marian-blue');
  const first = commitPhonePreview(selected, 'preview-save-0001');
  assert.equal(first.duplicate, false);
  assert.equal(first.preview.revision, 1);
  const duplicate = commitPhonePreview(first.preview, 'preview-save-0001');
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.preview.revision, 1);
  const changed = updatePhonePreviewDraft(first.preview, 'brightness', 80);
  assert.throws(() => commitPhonePreview(changed, 'preview-save-0001'), /conflicts with different settings/i);
});

test('T-ROS-06 local preset persists separately without changing prayer progress or adding a device record', async () => {
  const storage = createMemoryPrayerStorage();
  const first = experience(storage);
  await first.hydrate();
  await first.continueAsGuest();
  let view = first.openLightPreview();
  assert.equal(view.route, 'light-preview');
  view = first.setPhonePreviewDraft('presetId', 'warm-glow');
  view = first.setPhonePreviewDraft('brightness', 70);
  view = await first.savePhonePreview('preview-save-0002');
  assert.equal(view.route, 'home');
  assert.equal(view.phonePreview.savedLocally, true);

  const persisted = JSON.parse(storage.dump()[PHONE_PREVIEW_STORAGE_KEY]);
  assert.equal(persisted.presetId, 'warm-glow');
  assert.equal(persisted.brightness, 70);
  assert.equal('deviceId' in persisted, false);
  assert.equal('hardware' in persisted, false);

  const relaunched = experience(storage);
  const recovered = await relaunched.hydrate();
  assert.equal(recovered.phonePreview.presetId, 'warm-glow');
  assert.equal(recovered.phonePreview.brightness, 70);
  assert.equal(recovered.activePrayer, null);
  assert.equal(recovered.hardware.connected, false);
});

test('T-ROS-06 cancel restores the last saved preview and does not create storage', async () => {
  const storage = createMemoryPrayerStorage();
  const controller = experience(storage);
  await controller.hydrate();
  controller.openLightPreview();
  controller.setPhonePreviewDraft('presetId', 'custom');
  const cancelled = controller.cancelPhonePreview();
  assert.equal(cancelled.route, 'home');
  assert.equal(cancelled.phonePreview.presetId, 'pure-white');
  assert.equal(storage.dump()[PHONE_PREVIEW_STORAGE_KEY], undefined);
});

test('T-ROS-06 corrupt preview storage resets only the preview and preserves prayer state', async () => {
  const storage = createMemoryPrayerStorage();
  const first = experience(storage);
  await first.hydrate();
  await first.continueAsGuest();
  first.openMysteryPicker();
  await first.confirmMystery();
  await first.startPrayer();
  await storage.setItem(PHONE_PREVIEW_STORAGE_KEY, '{not-valid-json');

  const relaunched = experience(storage);
  const recovered = await relaunched.hydrate();
  assert.equal(recovered.route, 'home');
  assert.equal(recovered.onboardingComplete, true);
  assert.equal(recovered.activePrayer?.status, 'active');
  assert.equal(recovered.phonePreview.presetId, 'pure-white');
  assert.match(recovered.error, /preview settings could not be read/i);
});

test('T-ROS-06 failed preview storage write does not claim a committed revision', async () => {
  const values = new Map();
  const storage = {
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) {
      if (key === PHONE_PREVIEW_STORAGE_KEY) throw new Error('local storage unavailable');
      values.set(key, String(value));
    }
  };
  const controller = experience(storage);
  await controller.hydrate();
  controller.openLightPreview();
  controller.setPhonePreviewDraft('presetId', 'marian-blue');
  await assert.rejects(controller.savePhonePreview('preview-save-0003'), /storage unavailable/i);
  const afterFailure = controller.getView();
  assert.equal(afterFailure.phonePreview.presetId, 'marian-blue');
  assert.equal(afterFailure.phonePreview.revision, 0);
  assert.equal(afterFailure.phonePreview.savedLocally, false);
});

test('T-ROS-06 reduced motion forces a still effective transition without rewriting the saved choice', async () => {
  const storage = createMemoryPrayerStorage();
  const controller = experience(storage);
  await controller.hydrate();
  controller.setPreferenceDraft('reducedMotion', true);
  controller.openLightPreview();
  const view = controller.setPhonePreviewDraft('transition', 'gentle');
  assert.equal(view.phonePreview.transition, 'gentle');
  assert.equal(view.phonePreview.effectiveTransition, 'still');
});

test('T-ROS-06 atmosphere preferences remain inert when no approved local audio is bundled', async () => {
  const storage = createMemoryPrayerStorage();
  const controller = experience(storage);
  await controller.hydrate();
  let view = controller.openAtmospherePreview();
  assert.equal(view.route, 'atmosphere-preview');
  assert.equal(view.phonePreview.capabilities.licensedAudioAvailable, false);
  assert.equal(view.phonePreview.capabilities.audioPlaybackAvailable, false);
  view = controller.setPhonePreviewDraft('musicVolume', 60);
  assert.equal(view.phonePreview.musicVolume, 60);
  assert.equal(view.phonePreview.capabilities.audioPlaybackAvailable, false);
});

test('T-ROS-06 native source exposes accessible preview controls without transport or playback APIs', () => {
  const app = readFileSync(new URL('../App.js', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('../src/phone-preview.mjs', import.meta.url), 'utf8');
  assert.match(app, /PHONE PREVIEW ONLY/);
  assert.match(app, /No licensed audio bundled/);
  assert.match(app, /accessibilityRole="adjustable"/);
  assert.match(app, /Light response to music/);
  assert.match(app, /hardwareCommandAvailable/);
  assert.doesNotMatch(`${app}\n${preview}`, /expo-av|WebSocket|requestDeviceCommand|fetch\s*\(/);
  assert.doesNotMatch(preview, /Bluetooth/);
  assert.match(app, /Refuse Bluetooth/);
});
