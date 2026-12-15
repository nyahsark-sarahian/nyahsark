export const NATIVE_ENGLISH_COPY = Object.freeze({
  language: 'en',
  organization: "Nyah's Ark",
  rosary_name: 'Sarahian Rosary',
  offertory_name: 'Offertory',
  myworks_name: 'MyWorks',
  parish_name: 'Parish assistance',
  hebrew_yiddish_approved: false,
  dual_entry_skipped: false,
  website_copy_api: false
});

export const ENGLISH_COPY_BANNER =
  "Copy is English. Sarahian Rosary. Nyah's Ark. Hebrew and Yiddish stay unapproved.";

export const ACCESSIBILITY_BANNER =
  'English. Large text. High contrast. Reduce motion. Skip links stay on this phone. This is not a live WCAG certification.';

export const OFFLINE_BANNER =
  'Offline on this device. Nothing is emailed or pushed. Work stays queued until a local session is available.';

export const NATIVE_UX_EMPTY = Object.freeze({
  'native-accessibility': ACCESSIBILITY_BANNER,
  'native-offline': OFFLINE_BANNER,
  'native-english': ENGLISH_COPY_BANNER
});

export function nativeAccessibilityClosed() {
  return {
    items: [],
    large_text: true,
    high_contrast: true,
    reduce_motion: true,
    skip_link_local: true,
    keyboard_focus: true,
    live_wcag_claimed: false,
    live_email: false,
    website_privacy_api: false
  };
}

export function nativeOfflineClosed() {
  return {
    items: [],
    offline_local: true,
    queued_only: true,
    live_push_sent: false,
    live_email: false,
    live_sync: false
  };
}

export function createNativeUxState() {
  return {
    accessibility: nativeAccessibilityClosed(),
    offline: nativeOfflineClosed(),
    english: {...NATIVE_ENGLISH_COPY}
  };
}

export function nativeUxView(state) {
  return {
    nativeUx: state,
    accessibilityBanner: ACCESSIBILITY_BANNER,
    offlineBanner: OFFLINE_BANNER,
    englishCopyBanner: ENGLISH_COPY_BANNER
  };
}

function refuseLiveAccessibility(payload) {
  if (payload.live_wcag_claimed || payload.live_email || payload.website_privacy_api) {
    throw new Error('Native app refused live accessibility certification.');
  }
}

function refuseLiveOffline(payload) {
  if (payload.live_push_sent || payload.live_email || payload.live_sync) {
    throw new Error('Native app refused live offline sync.');
  }
}

function refuseUnapprovedCopy(payload) {
  if (payload.hebrew_yiddish_approved || payload.dual_entry_skipped || payload.language !== 'en' || payload.website_copy_api) {
    throw new Error('Native app refused unapproved language copy.');
  }
  if (payload.rosary_name && payload.rosary_name !== 'Sarahian Rosary') {
    throw new Error('Native app refused a Sarahian misspelling.');
  }
}

export async function openClosedNativeUx(kind, client = {}) {
  if (kind === 'native-accessibility') {
    const payload = client.inspectNativeAccessibility
      ? await client.inspectNativeAccessibility()
      : nativeAccessibilityClosed();
    refuseLiveAccessibility(payload);
    return {route: 'native-accessibility', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-offline') {
    const payload = client.inspectNativeOffline
      ? await client.inspectNativeOffline()
      : nativeOfflineClosed();
    refuseLiveOffline(payload);
    return {route: 'native-offline', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-english') {
    const payload = client.inspectNativeEnglish
      ? await client.inspectNativeEnglish()
      : {...NATIVE_ENGLISH_COPY};
    refuseUnapprovedCopy(payload);
    return {route: 'native-english', payload, empty: false};
  }
  throw new Error('Native UX overlay is unknown.');
}

export function applyNativeUxOpened(opened, state) {
  if (opened.route === 'native-accessibility' && opened.payload) {
    state.accessibility = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: ACCESSIBILITY_BANNER};
  }
  if (opened.route === 'native-offline' && opened.payload) {
    state.offline = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: OFFLINE_BANNER};
  }
  if (opened.route === 'native-english' && opened.payload) {
    state.english = opened.payload;
    return {phase: 'success', status: ENGLISH_COPY_BANNER};
  }
  return null;
}

export function attachNativeUxShell({run, client = {}, apply}) {
  function open(kind) {
    return run(async () => {
      apply(await openClosedNativeUx(kind, client));
    });
  }
  return {
    openNativeAccessibility() { return open('native-accessibility'); },
    openNativeOffline() { return open('native-offline'); },
    openNativeEnglish() { return open('native-english'); }
  };
}
