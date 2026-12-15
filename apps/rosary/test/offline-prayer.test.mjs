import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ROSARY_SCHEMA_VERSION,
  ROSARY_STORAGE_KEY,
  createMemoryPrayerStorage,
  createOfflinePrayerExperience
} from '../src/offline-prayer.mjs';

function deterministicExperience(storage, options = {}) {
  let clock = options.startTime || Date.parse('2026-12-14T12:00:00.000Z');
  let sequence = 0;
  return createOfflinePrayerExperience({
    storage,
    now: () => {
      clock += 1000;
      return clock;
    },
    idFactory: () => options.id || `local-session-${++sequence}`
  });
}

test('first launch is guest-first and requires no client, account, hardware, or network', async () => {
  const storage = createMemoryPrayerStorage();
  const experience = deterministicExperience(storage);
  const welcome = await experience.hydrate();

  assert.equal(welcome.route, 'welcome');
  assert.equal(welcome.onboardingComplete, false);
  assert.equal(welcome.hardware.available, false);
  assert.equal(welcome.hardware.connected, false);
  assert.equal(welcome.hardwareProgress, null);

  const home = await experience.continueAsGuest();
  assert.equal(home.route, 'home');
  assert.equal(home.profile.mode, 'guest');
  assert.equal(home.profile.displayName, 'Friend');
  assert.equal(home.onboardingComplete, true);

  const saved = JSON.parse(storage.dump()[ROSARY_STORAGE_KEY]);
  assert.equal(saved.version, ROSARY_SCHEMA_VERSION);
  assert.equal(saved.onboardingComplete, true);
  assert.equal(saved.activePrayer, null);
});

test('comfort preferences and a paused prayer survive a new app instance', async () => {
  const storage = createMemoryPrayerStorage();
  const first = deterministicExperience(storage, {id: 'recoverable-prayer'});
  await first.hydrate();
  first.openComfortSetup();
  first.setPreferenceDraft('largeText', true);
  first.setPreferenceDraft('reducedMotion', true);
  await first.continueAsGuest({fromComfort: true});
  first.openMysteryPicker();
  first.selectMystery('Sorrowful');
  await first.confirmMystery();
  await first.startPrayer();

  const advanced = await first.advancePrayer('next-0001');
  assert.equal(advanced.activePrayer.stepIndex, 1);
  const duplicate = await first.advancePrayer('next-0001');
  assert.equal(duplicate.activePrayer.stepIndex, 1, 'an operation id is applied only once');
  const previous = await first.previousPrayer('previous-0001');
  assert.equal(previous.activePrayer.stepIndex, 0);
  const paused = await first.pausePrayer();
  assert.equal(paused.route, 'paused');
  assert.equal(paused.activePrayer.status, 'paused');

  const relaunched = deterministicExperience(storage);
  const recovered = await relaunched.hydrate();
  assert.equal(recovered.route, 'home');
  assert.equal(recovered.canResume, true);
  assert.equal(recovered.preferences.largeText, true);
  assert.equal(recovered.preferences.reducedMotion, true);
  assert.equal(recovered.activePrayer.id, 'recoverable-prayer');
  assert.equal(recovered.activePrayer.mystery, 'Sorrowful');
  assert.equal(recovered.activePrayer.stepIndex, 0);
  assert.equal(recovered.phoneProgress.savedLocally, true);
  assert.equal(recovered.hardwareProgress, null);

  const resumed = await relaunched.resumePrayer();
  assert.equal(resumed.route, 'prayer');
  assert.equal(resumed.activePrayer.status, 'active');
  relaunched.openOptions();
  relaunched.setPreferenceDraft('largeText', false);
  const cancelledOptions = relaunched.cancelOptions();
  assert.equal(cancelledOptions.route, 'prayer');
  assert.equal(cancelledOptions.preferences.largeText, true, 'back restores the last saved option value');
});

test('all 59 local steps complete once and append one idempotent history record', async () => {
  const storage = createMemoryPrayerStorage();
  const experience = deterministicExperience(storage, {id: 'completed-prayer'});
  await experience.hydrate();
  await experience.continueAsGuest();
  experience.openMysteryPicker();
  experience.selectMystery('Joyful');
  await experience.confirmMystery();
  await experience.startPrayer();

  for (let step = 1; step < 59; step += 1) {
    const view = await experience.advancePrayer(`next-${step}`);
    assert.equal(view.activePrayer.stepIndex, step);
    assert.equal(view.activePrayer.status, 'active');
  }

  const completed = await experience.advancePrayer('finish-0001');
  assert.equal(completed.route, 'complete');
  assert.equal(completed.activePrayer.status, 'completed');
  assert.equal(completed.activePrayer.stepIndex, 58);
  assert.equal(completed.history.length, 1);
  assert.equal(completed.history[0].id, 'completed-prayer');
  assert.equal(completed.history[0].stepCount, 59);

  const duplicateCompletion = await experience.completePrayer('finish-0001');
  assert.equal(duplicateCompletion.history.length, 1);

  const relaunched = deterministicExperience(storage);
  const home = await relaunched.hydrate();
  assert.equal(home.route, 'home');
  assert.equal(home.canResume, false);
  assert.equal(home.history.length, 1);
});

test('prayer guide exposes bundled local copy and separate phone progress', async () => {
  const storage = createMemoryPrayerStorage();
  const experience = deterministicExperience(storage, {id: 'guide-prayer'});
  await experience.hydrate();
  await experience.continueAsGuest();
  experience.openMysteryPicker();
  experience.selectMystery('Joyful');
  await experience.confirmMystery();
  const started = await experience.startPrayer();

  assert.equal(started.prayerStep.prayerName, 'Sign of the Cross');
  assert.match(started.prayerStep.text, /presence of God/i);
  assert.deepEqual(started.phoneProgress, {currentStep: 1, totalSteps: 59, savedLocally: true});
  assert.equal(started.hardwareProgress, null);
  assert.match(started.hardware.reason, /no live rosary hardware/i);

  let view = started;
  for (let step = 1; step <= 7; step += 1) view = await experience.advancePrayer(`guide-${step}`);
  assert.equal(view.prayerStep.title, 'The Annunciation');
  assert.equal(view.prayerStep.prayerName, 'Hail Mary');
  assert.match(view.prayerStep.text, /full of grace/i);
});

test('corrupt storage fails closed to a fresh welcome without exposing account state', async () => {
  const storage = createMemoryPrayerStorage({[ROSARY_STORAGE_KEY]: '{not valid json'});
  const experience = deterministicExperience(storage);
  const view = await experience.hydrate();

  assert.equal(view.route, 'welcome');
  assert.equal(view.onboardingComplete, false);
  assert.equal(view.activePrayer, null);
  assert.match(view.error, /could not be read/i);
  assert.equal(view.hardware.available, false);
});
