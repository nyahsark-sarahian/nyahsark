import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESSIBILITY_BANNER,
  ADVERTISING_ID_BANNER,
  BACKGROUND_FETCH_BANNER,
  BILINGUAL_GRANT_BANNER,
  BIOMETRIC_BANNER,
  BLUETOOTH_BANNER,
  CALENDAR_BANNER,
  CAPTURE_CONSENT_BANNER,
  CATHOLIC_ONLY_BANNER,
  CLIPBOARD_BANNER,
  CONTACTS_BANNER,
  DUAL_ENTRY_BANNER,
  ENGLISH_COPY_BANNER,
  KEYBOARD_FOCUS_BANNER,
  LIVE_WCAG_BANNER,
  LOCAL_SESSION_BANNER,
  LOCATION_BANNER,
  MIXED_CATALOG_BANNER,
  NEARBY_BANNER,
  NFC_BANNER,
  NATIVE_ENGLISH_COPY,
  NATIVE_UX_EMPTY,
  OFFLINE_BANNER,
  PHOTO_BYTES_BANNER,
  PRIVACY_PREFERENCE_BANNER,
  QUEUED_NOTICE_BANNER,
  SCREEN_CAPTURE_BANNER,
  SENSORS_BANNER,
  SESSION_STUB_TTL_HOURS,
  SESSION_TIMEOUT_BANNER,
  SMS_BANNER,
  USB_BANNER,
  VAULT_BYTES_BANNER,
  WIFI_BANNER,
  applyNativeUxOpened,
  assertSettingsSaveClosed,
  attachNativeUxShell,
  createNativeUxState,
  nativeAccessibilityClosed,
  nativeAdvertisingIdClosed,
  nativeBackgroundFetchClosed,
  nativeBilingualGrantClosed,
  nativeBiometricClosed,
  nativeBluetoothClosed,
  nativeCalendarClosed,
  nativeCaptureConsentClosed,
  nativeCatholicOnlyClosed,
  nativeClipboardClosed,
  nativeContactsClosed,
  nativeDualEntryClosed,
  nativeLocalSessionClosed,
  nativeKeyboardFocusClosed,
  nativeLocationClosed,
  nativeNearbyClosed,
  nativeNfcClosed,
  nativeMixedCatalogClosed,
  nativeOfflineClosed,
  nativePhotoBytesClosed,
  nativePrivacyPreferenceClosed,
  nativeQueuedNoticeClosed,
  nativeScreenCaptureClosed,
  nativeSensorsClosed,
  nativeSessionTimeoutClosed,
  nativeSmsClosed,
  nativeUxView,
  nativeUsbClosed,
  nativeVaultBytesClosed,
  nativeWcagClosed,
  nativeWifiClosed,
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
  await assert.rejects(openClosedNativeUx('native-bilingual', {
    inspectNativeBilingual: async () => ({...nativeBilingualGrantClosed(), bilingual_grant: true})
  }), /bilingual Hebrew\/Yiddish grant/);
  await assert.rejects(openClosedNativeUx('native-dual-entry', {
    inspectNativeDualEntry: async () => ({...nativeDualEntryClosed(), skip_selector: true})
  }), /skipping dual entry/);
  await assert.rejects(openClosedNativeUx('native-wcag', {
    inspectNativeWcag: async () => ({...nativeWcagClosed(), live_wcag_claimed: true})
  }), /live WCAG certification/);
  await assert.rejects(openClosedNativeUx('native-catholic', {
    inspectNativeCatholic: async () => ({...nativeCatholicOnlyClosed(), jewish_root: true})
  }), /Hebrew\/Jewish root/);
  await assert.rejects(openClosedNativeUx('native-session', {
    inspectNativeSession: async () => ({...nativeLocalSessionClosed(), website_auth: true})
  }), /website identity/);
  await assert.rejects(openClosedNativeUx('native-privacy', {
    inspectNativePrivacy: async () => ({...nativePrivacyPreferenceClosed(), privacy_visibility: 'PUBLIC'})
  }), /public privacy listing/);
  await assert.rejects(openClosedNativeUx('native-timeout', {
    inspectNativeTimeout: async () => ({...nativeSessionTimeoutClosed(), identity_refresh: true})
  }), /website identity refresh/);
  await assert.rejects(openClosedNativeUx('native-catalog', {
    inspectNativeCatalog: async () => ({...nativeMixedCatalogClosed(), mixed_catalog: true})
  }), /mixed catalog/);
  await assert.rejects(openClosedNativeUx('native-notices', {
    inspectNativeNotices: async () => ({...nativeQueuedNoticeClosed(), live_push_sent: true})
  }), /live push/);
  await assert.rejects(openClosedNativeUx('native-keyboard', {
    inspectNativeKeyboard: async () => ({...nativeKeyboardFocusClosed(), live_keyboard_capture: true})
  }), /live keyboard capture/);
  await assert.rejects(openClosedNativeUx('native-capture', {
    inspectNativeCapture: async () => ({...nativeCaptureConsentClosed(), camera: true})
  }), /live capture/);
  await assert.rejects(openClosedNativeUx('native-photo', {
    inspectNativePhoto: async () => ({...nativePhotoBytesClosed(), photo_bytes: 12})
  }), /photo bytes/);
  await assert.rejects(openClosedNativeUx('native-vault', {
    inspectNativeVault: async () => ({...nativeVaultBytesClosed(), vault_bytes: 8})
  }), /vault bytes/);
  await assert.rejects(openClosedNativeUx('native-location', {
    inspectNativeLocation: async () => ({...nativeLocationClosed(), gps: true})
  }), /live location/);
  await assert.rejects(openClosedNativeUx('native-contacts', {
    inspectNativeContacts: async () => ({...nativeContactsClosed(), address_book: true})
  }), /contacts/);
  await assert.rejects(openClosedNativeUx('native-clipboard', {
    inspectNativeClipboard: async () => ({...nativeClipboardClosed(), clipboard_read: true})
  }), /clipboard/);
  await assert.rejects(openClosedNativeUx('native-biometric', {
    inspectNativeBiometric: async () => ({...nativeBiometricClosed(), biometric: true})
  }), /biometric/);
  await assert.rejects(openClosedNativeUx('native-advertising', {
    inspectNativeAdvertising: async () => ({...nativeAdvertisingIdClosed(), advertising_id: true})
  }), /advertising ID/);
  await assert.rejects(openClosedNativeUx('native-background', {
    inspectNativeBackground: async () => ({...nativeBackgroundFetchClosed(), background_fetch: true})
  }), /background fetch/);
  await assert.rejects(openClosedNativeUx('native-calendar', {
    inspectNativeCalendar: async () => ({...nativeCalendarClosed(), calendar_read: true})
  }), /calendar/);
  await assert.rejects(openClosedNativeUx('native-sms', {
    inspectNativeSms: async () => ({...nativeSmsClosed(), sms: true})
  }), /SMS/);
  await assert.rejects(openClosedNativeUx('native-sensors', {
    inspectNativeSensors: async () => ({...nativeSensorsClosed(), motion: true})
  }), /sensors/);
  await assert.rejects(openClosedNativeUx('native-nfc', {
    inspectNativeNfc: async () => ({...nativeNfcClosed(), nfc: true})
  }), /NFC/);
  await assert.rejects(openClosedNativeUx('native-bluetooth', {
    inspectNativeBluetooth: async () => ({...nativeBluetoothClosed(), bluetooth: true})
  }), /Bluetooth/);
  await assert.rejects(openClosedNativeUx('native-nearby', {
    inspectNativeNearby: async () => ({...nativeNearbyClosed(), nearby_discovery: true})
  }), /nearby devices/);
  await assert.rejects(openClosedNativeUx('native-screen', {
    inspectNativeScreen: async () => ({...nativeScreenCaptureClosed(), screen_record: true})
  }), /screen capture/);
  await assert.rejects(openClosedNativeUx('native-usb', {
    inspectNativeUsb: async () => ({...nativeUsbClosed(), usb: true})
  }), /USB/);
  await assert.rejects(openClosedNativeUx('native-wifi', {
    inspectNativeWifi: async () => ({...nativeWifiClosed(), wifi_direct: true})
  }), /Wi-Fi Direct/);
  assert.throws(() => assertSettingsSaveClosed({hebrew_yiddish_approved: true}), /bilingual Hebrew\/Yiddish grant/);
  assert.throws(() => assertSettingsSaveClosed({skip_selector: true}), /skipping dual entry/);
  assert.throws(() => assertSettingsSaveClosed({live_wcag_claimed: true}), /live accessibility certification/);
  assert.throws(() => assertSettingsSaveClosed({faith_scope: 'JEWISH'}), /Hebrew\/Jewish root/);
  assert.throws(() => assertSettingsSaveClosed({privacy_visibility: 'PUBLIC'}), /public privacy listing/);
  assertSettingsSaveClosed({preferred_language: 'en', hebrew_yiddish_approved: false, skip_selector: false, live_wcag_claimed: false, privacy_visibility: 'PRIVATE'});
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
  const dual = await shell.openDualEntryReminder();
  assert.equal(dual.route, 'native-dual-entry');
  assert.equal(dual.phase, 'empty');
  assert.equal(state.dualEntry.skip_selector, false);
  assert.equal(NATIVE_UX_EMPTY['native-dual-entry'], DUAL_ENTRY_BANNER);
  assert.equal(NATIVE_UX_EMPTY['native-bilingual'], BILINGUAL_GRANT_BANNER);
  assert.equal(NATIVE_UX_EMPTY['native-wcag'], LIVE_WCAG_BANNER);
  assert.equal(NATIVE_UX_EMPTY['native-catholic'], CATHOLIC_ONLY_BANNER);
  assert.equal(NATIVE_UX_EMPTY['native-session'], LOCAL_SESSION_BANNER);
  const catholic = await shell.openCatholicOnly();
  assert.equal(catholic.route, 'native-catholic');
  assert.equal(catholic.phase, 'empty');
  assert.equal(state.catholic.faith_scope, 'CATHOLIC');
  const localSession = await shell.openLocalSession();
  assert.equal(localSession.route, 'native-session');
  assert.equal(localSession.phase, 'empty');
  assert.equal(state.session.website_auth, false);
  const privacy = await shell.openPrivacyPreference();
  assert.equal(privacy.route, 'native-privacy');
  assert.equal(privacy.phase, 'empty');
  assert.equal(state.privacy.privacy_visibility, 'PRIVATE');
  assert.equal(NATIVE_UX_EMPTY['native-privacy'], PRIVACY_PREFERENCE_BANNER);
  const timeout = await shell.openSessionTimeout();
  assert.equal(timeout.route, 'native-timeout');
  assert.equal(timeout.phase, 'empty');
  assert.equal(state.timeout.ttl_hours, SESSION_STUB_TTL_HOURS);
  assert.equal(state.timeout.identity_refresh, false);
  assert.equal(NATIVE_UX_EMPTY['native-timeout'], SESSION_TIMEOUT_BANNER);
  const catalog = await shell.openCatholicCatalog();
  assert.equal(catalog.route, 'native-catalog');
  assert.equal(catalog.phase, 'empty');
  assert.equal(state.catalog.mixed_catalog, false);
  assert.equal(NATIVE_UX_EMPTY['native-catalog'], MIXED_CATALOG_BANNER);
  const notices = await shell.openQueuedNotice();
  assert.equal(notices.route, 'native-notices');
  assert.equal(notices.phase, 'empty');
  assert.equal(state.notices.live_push_sent, false);
  assert.equal(NATIVE_UX_EMPTY['native-notices'], QUEUED_NOTICE_BANNER);
  const keyboard = await shell.openKeyboardFocus();
  assert.equal(keyboard.route, 'native-keyboard');
  assert.equal(keyboard.phase, 'empty');
  assert.equal(state.keyboard.live_keyboard_capture, false);
  assert.equal(NATIVE_UX_EMPTY['native-keyboard'], KEYBOARD_FOCUS_BANNER);
  const capture = await shell.openCaptureConsent();
  assert.equal(capture.route, 'native-capture');
  assert.equal(capture.phase, 'empty');
  assert.equal(state.capture.camera, false);
  assert.equal(NATIVE_UX_EMPTY['native-capture'], CAPTURE_CONSENT_BANNER);
  const photo = await shell.openPhotoBytes();
  assert.equal(photo.route, 'native-photo');
  assert.equal(photo.phase, 'empty');
  assert.equal(state.photo.photo_bytes, 0);
  assert.equal(NATIVE_UX_EMPTY['native-photo'], PHOTO_BYTES_BANNER);
  const vault = await shell.openVaultBytes();
  assert.equal(vault.route, 'native-vault');
  assert.equal(vault.phase, 'empty');
  assert.equal(state.vault.vault_bytes, 0);
  assert.equal(NATIVE_UX_EMPTY['native-vault'], VAULT_BYTES_BANNER);
  const location = await shell.openLocation();
  assert.equal(location.route, 'native-location');
  assert.equal(location.phase, 'empty');
  assert.equal(state.location.gps, false);
  assert.equal(NATIVE_UX_EMPTY['native-location'], LOCATION_BANNER);
  const contacts = await shell.openContacts();
  assert.equal(contacts.route, 'native-contacts');
  assert.equal(contacts.phase, 'empty');
  assert.equal(state.contacts.address_book, false);
  assert.equal(NATIVE_UX_EMPTY['native-contacts'], CONTACTS_BANNER);
  const clipboard = await shell.openClipboard();
  assert.equal(clipboard.route, 'native-clipboard');
  assert.equal(clipboard.phase, 'empty');
  assert.equal(state.clipboard.clipboard_read, false);
  assert.equal(NATIVE_UX_EMPTY['native-clipboard'], CLIPBOARD_BANNER);
  const biometric = await shell.openBiometric();
  assert.equal(biometric.route, 'native-biometric');
  assert.equal(biometric.phase, 'empty');
  assert.equal(state.biometric.passkey, false);
  assert.equal(NATIVE_UX_EMPTY['native-biometric'], BIOMETRIC_BANNER);
  const advertising = await shell.openAdvertisingId();
  assert.equal(advertising.route, 'native-advertising');
  assert.equal(advertising.phase, 'empty');
  assert.equal(state.advertising.advertising_id, false);
  assert.equal(NATIVE_UX_EMPTY['native-advertising'], ADVERTISING_ID_BANNER);
  const background = await shell.openBackgroundFetch();
  assert.equal(background.route, 'native-background');
  assert.equal(background.phase, 'empty');
  assert.equal(state.background.background_fetch, false);
  assert.equal(NATIVE_UX_EMPTY['native-background'], BACKGROUND_FETCH_BANNER);
  const calendar = await shell.openCalendar();
  assert.equal(calendar.route, 'native-calendar');
  assert.equal(calendar.phase, 'empty');
  assert.equal(state.calendar.calendar_read, false);
  assert.equal(NATIVE_UX_EMPTY['native-calendar'], CALENDAR_BANNER);
  const sms = await shell.openSms();
  assert.equal(sms.route, 'native-sms');
  assert.equal(sms.phase, 'empty');
  assert.equal(state.sms.live_message, false);
  assert.equal(NATIVE_UX_EMPTY['native-sms'], SMS_BANNER);
  const sensors = await shell.openSensors();
  assert.equal(sensors.route, 'native-sensors');
  assert.equal(sensors.phase, 'empty');
  assert.equal(state.sensors.sensor_bytes, 0);
  assert.equal(NATIVE_UX_EMPTY['native-sensors'], SENSORS_BANNER);
  const nfc = await shell.openNfc();
  assert.equal(nfc.route, 'native-nfc');
  assert.equal(nfc.phase, 'empty');
  assert.equal(state.nfc.tag_read, false);
  assert.equal(NATIVE_UX_EMPTY['native-nfc'], NFC_BANNER);
  const bluetooth = await shell.openBluetooth();
  assert.equal(bluetooth.route, 'native-bluetooth');
  assert.equal(bluetooth.phase, 'empty');
  assert.equal(state.bluetooth.scan, false);
  assert.equal(NATIVE_UX_EMPTY['native-bluetooth'], BLUETOOTH_BANNER);
  const nearby = await shell.openNearby();
  assert.equal(nearby.route, 'native-nearby');
  assert.equal(nearby.phase, 'empty');
  assert.equal(state.nearby.devices_found, 0);
  assert.equal(NATIVE_UX_EMPTY['native-nearby'], NEARBY_BANNER);
  const screen = await shell.openScreenCapture();
  assert.equal(screen.route, 'native-screen');
  assert.equal(screen.phase, 'empty');
  assert.equal(state.screen.screen_record, false);
  assert.equal(NATIVE_UX_EMPTY['native-screen'], SCREEN_CAPTURE_BANNER);
  const usb = await shell.openUsb();
  assert.equal(usb.route, 'native-usb');
  assert.equal(usb.phase, 'empty');
  assert.equal(state.usb.accessory, false);
  assert.equal(NATIVE_UX_EMPTY['native-usb'], USB_BANNER);
  const wifi = await shell.openWifi();
  assert.equal(wifi.route, 'native-wifi');
  assert.equal(wifi.phase, 'empty');
  assert.equal(state.wifi.wifi_direct, false);
  assert.equal(NATIVE_UX_EMPTY['native-wifi'], WIFI_BANNER);
  await assert.rejects(shell.refuseBilingualGrant(), /bilingual Hebrew\/Yiddish grant/);
  await assert.rejects(shell.refuseLiveWcag(), /live WCAG certification/);
  await assert.rejects(shell.refuseJewishRoot(), /Hebrew\/Jewish root/);
  await assert.rejects(shell.refuseWebsiteIdentity(), /website identity/);
  await assert.rejects(shell.refusePublicPrivacy(), /public privacy listing/);
  await assert.rejects(shell.refuseIdentityRefresh(), /website identity refresh/);
  await assert.rejects(shell.refuseMixedCatalog(), /mixed catalog/);
  await assert.rejects(shell.refuseLivePush(), /live push/);
  await assert.rejects(shell.refuseLiveKeyboardCapture(), /live keyboard capture/);
  await assert.rejects(shell.refuseLiveCapture(), /live capture/);
  await assert.rejects(shell.refusePhotoBytes(), /photo bytes/);
  await assert.rejects(shell.refuseVaultBytes(), /vault bytes/);
  await assert.rejects(shell.refuseLiveLocation(), /live location/);
  await assert.rejects(shell.refuseContacts(), /contacts/);
  await assert.rejects(shell.refuseClipboard(), /clipboard/);
  await assert.rejects(shell.refuseBiometric(), /biometric/);
  await assert.rejects(shell.refuseAdvertisingId(), /advertising ID/);
  await assert.rejects(shell.refuseBackgroundFetch(), /background fetch/);
  await assert.rejects(shell.refuseCalendar(), /calendar/);
  await assert.rejects(shell.refuseSms(), /SMS/);
  await assert.rejects(shell.refuseSensors(), /sensors/);
  await assert.rejects(shell.refuseNfc(), /NFC/);
  await assert.rejects(shell.refuseBluetooth(), /Bluetooth/);
  await assert.rejects(shell.refuseNearby(), /nearby devices/);
  await assert.rejects(shell.refuseScreenCapture(), /screen capture/);
  await assert.rejects(shell.refuseUsb(), /USB/);
  await assert.rejects(shell.refuseWifi(), /Wi-Fi Direct/);
});
