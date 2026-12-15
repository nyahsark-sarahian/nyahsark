import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESSIBILITY_BANNER,
  ENGLISH_COPY_BANNER,
  NATIVE_ENGLISH_COPY,
  NATIVE_UX_EMPTY,
  OFFLINE_BANNER,
  applyNativeUxOpened,
  attachNativeUxShell,
  createNativeUxState,
  nativeAccessibilityClosed,
  nativeOfflineClosed,
  nativeUxView,
  openClosedNativeUx
} from '../native-ux-overlay.mjs';

test('native UX overlays stay English, empty, and fail-closed', async () => {
  const accessibility = nativeAccessibilityClosed();
  const offline = nativeOfflineClosed();
  assert.equal(accessibility.items.length, 0);
  assert.equal(accessibility.large_text, true);
  assert.equal(accessibility.high_contrast, true);
  assert.equal(accessibility.reduce_motion, true);
  assert.equal(accessibility.skip_link_local, true);
  assert.equal(accessibility.live_wcag_claimed, false);
  assert.equal(accessibility.website_privacy_api, false);
  assert.equal(offline.queued_only, true);
  assert.equal(offline.live_push_sent, false);
  assert.equal(offline.live_email, false);
  assert.equal(offline.live_sync, false);
  assert.equal(NATIVE_ENGLISH_COPY.language, 'en');
  assert.equal(NATIVE_ENGLISH_COPY.rosary_name, 'Sarahian Rosary');
  assert.equal(NATIVE_ENGLISH_COPY.organization, "Nyah's Ark");
  assert.equal(NATIVE_ENGLISH_COPY.hebrew_yiddish_approved, false);
  assert.match(ENGLISH_COPY_BANNER, /Sarahian Rosary/);
  assert.match(ACCESSIBILITY_BANNER, /not a live WCAG/);
  assert.match(OFFLINE_BANNER, /Nothing is emailed or pushed/);
  const opened = await openClosedNativeUx('native-accessibility');
  assert.equal(opened.empty, true);
  assert.equal(opened.route, 'native-accessibility');
  const state = createNativeUxState();
  const next = applyNativeUxOpened(opened, state);
  assert.equal(next.phase, 'empty');
  assert.equal(next.status, NATIVE_UX_EMPTY['native-accessibility']);
  const view = nativeUxView(state);
  assert.equal(view.englishCopyBanner, ENGLISH_COPY_BANNER);
});

test('native UX overlays refuse live WCAG, sync, and unapproved copy', async () => {
  await assert.rejects(openClosedNativeUx('native-accessibility', {
    inspectNativeAccessibility: async () => ({...nativeAccessibilityClosed(), live_wcag_claimed: true})
  }), /live accessibility certification/);
  await assert.rejects(openClosedNativeUx('native-offline', {
    inspectNativeOffline: async () => ({...nativeOfflineClosed(), live_push_sent: true})
  }), /live offline sync/);
  await assert.rejects(openClosedNativeUx('native-english', {
    inspectNativeEnglish: async () => ({...NATIVE_ENGLISH_COPY, hebrew_yiddish_approved: true})
  }), /unapproved language copy/);
  await assert.rejects(openClosedNativeUx('native-english', {
    inspectNativeEnglish: async () => ({...NATIVE_ENGLISH_COPY, rosary_name: 'Sarian Rosary'})
  }), /Sarahian misspelling/);
});

test('native UX shell inspects locally without fetch', async () => {
  let fetched = 0;
  const state = createNativeUxState();
  let phase = 'idle';
  let route = 'home';
  const shell = attachNativeUxShell({
    client: {
      inspectNativeAccessibility() { fetched += 1; return Promise.resolve(nativeAccessibilityClosed()); }
    },
    run: async (work) => {
      phase = 'loading';
      await work();
      return {phase, route};
    },
    apply(opened) {
      route = opened.route;
      const next = applyNativeUxOpened(opened, state);
      if (next) phase = next.phase;
    }
  });
  const opened = await shell.openNativeAccessibility();
  assert.equal(opened.phase, 'empty');
  assert.equal(opened.route, 'native-accessibility');
  assert.equal(fetched, 1);
  const offline = await shell.openNativeOffline();
  assert.equal(offline.route, 'native-offline');
  assert.equal(offline.phase, 'empty');
  const english = await shell.openNativeEnglish();
  assert.equal(english.route, 'native-english');
  assert.equal(english.phase, 'success');
});
