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

export const BILINGUAL_GRANT_BANNER =
  'Hebrew and Yiddish stay unapproved. This native app does not accept a bilingual grant.';

export const DUAL_ENTRY_BANNER =
  'The website dual-entry page is never skipped. Catholic and Hebrew/Jewish remain separate. This app is Catholic only.';

export const LIVE_WCAG_BANNER =
  'This is not a live WCAG certification. Accessibility stays on this phone.';

export const CATHOLIC_ONLY_BANNER =
  'This app is Catholic only. The Hebrew/Jewish root is never selected. Dual entry is never skipped.';

export const LOCAL_SESSION_BANNER =
  'This is a local session stub. Website identity is not used. Nothing is emailed.';

export const PRIVACY_PREFERENCE_BANNER =
  'Privacy stays PRIVATE. Public listings and website privacy APIs are not used.';

export const SESSION_TIMEOUT_BANNER =
  'Local session stub expires after twelve hours. Website identity is not refreshed. Nothing is emailed.';

export const MIXED_CATALOG_BANNER =
  'Browse is Catholic only. Mixed Catholic and Hebrew/Jewish catalogs are refused.';

export const QUEUED_NOTICE_BANNER =
  'Notices stay IN_APP_QUEUED on this phone. Nothing is pushed or emailed. Delivery is never SENT.';

export const KEYBOARD_FOCUS_BANNER =
  'Keyboard focus and skip links stay on this phone. Live keyboard capture is refused.';

export const CAPTURE_CONSENT_BANNER =
  'Capture consent stays on this phone. Camera and microphone are not used. Nothing is uploaded.';

export const PHOTO_BYTES_BANNER =
  'Photo bytes are not stored on this native app. No camera-roll upload. No live storage.';

export const VAULT_BYTES_BANNER =
  'Vault bytes stay on the website Worker. This native app stores no documents.';

export const LOCATION_BANNER =
  'Location stays off this native app. GPS, IP geolocation, and precise coordinates are refused. Nothing is uploaded.';

export const CONTACTS_BANNER =
  'The address book is not read. Contacts stay on this phone. Nothing is uploaded.';

export const CLIPBOARD_BANNER =
  'Clipboard stays on this phone. Live clipboard sync is refused. Nothing is uploaded.';

export const BIOMETRIC_BANNER =
  'Biometrics stay on this phone. Passkeys and live identity checks are refused. Nothing is uploaded.';

export const ADVERTISING_ID_BANNER =
  'Advertising identifiers are not collected. Device fingerprinting is refused. Nothing is uploaded.';

export const BACKGROUND_FETCH_BANNER =
  'Background fetch stays off. This native app does not wake to sync. Nothing is emailed or pushed.';

export const CALENDAR_BANNER =
  'Calendar stays on this phone. Live calendar sync is refused. Nothing is uploaded.';

export const SMS_BANNER =
  'SMS and phone numbers stay on this phone. Live messaging is refused. Nothing is emailed or sent.';

export const SENSORS_BANNER =
  'Motion sensors stay on this phone. Live sensor streaming is refused. Nothing is uploaded.';

export const NFC_BANNER =
  'NFC stays off. This native app does not tap, read, or write tags. Nothing is uploaded.';

export const BLUETOOTH_BANNER =
  'Bluetooth stays off. This native app does not scan or pair. Nothing is uploaded.';

export const NEARBY_BANNER =
  'Nearby-device discovery stays off. This native app does not scan for nearby devices. Nothing is uploaded.';

export const SCREEN_CAPTURE_BANNER =
  'Screen capture stays off. This native app does not record or share the screen. Nothing is uploaded.';

export const USB_BANNER =
  'USB accessories stay disconnected. This native app does not talk to USB devices. Nothing is uploaded.';

export const WIFI_BANNER =
  'Wi-Fi Direct stays off. This native app does not join or host a local radio network. Nothing is uploaded.';

export const SESSION_STUB_TTL_HOURS = 12;

export const NATIVE_UX_EMPTY = Object.freeze({
  'native-accessibility': ACCESSIBILITY_BANNER,
  'native-offline': OFFLINE_BANNER,
  'native-english': ENGLISH_COPY_BANNER,
  'native-bilingual': BILINGUAL_GRANT_BANNER,
  'native-dual-entry': DUAL_ENTRY_BANNER,
  'native-wcag': LIVE_WCAG_BANNER,
  'native-catholic': CATHOLIC_ONLY_BANNER,
  'native-session': LOCAL_SESSION_BANNER,
  'native-privacy': PRIVACY_PREFERENCE_BANNER,
  'native-timeout': SESSION_TIMEOUT_BANNER,
  'native-catalog': MIXED_CATALOG_BANNER,
  'native-notices': QUEUED_NOTICE_BANNER,
  'native-keyboard': KEYBOARD_FOCUS_BANNER,
  'native-capture': CAPTURE_CONSENT_BANNER,
  'native-photo': PHOTO_BYTES_BANNER,
  'native-vault': VAULT_BYTES_BANNER,
  'native-location': LOCATION_BANNER,
  'native-contacts': CONTACTS_BANNER,
  'native-clipboard': CLIPBOARD_BANNER,
  'native-biometric': BIOMETRIC_BANNER,
  'native-advertising': ADVERTISING_ID_BANNER,
  'native-background': BACKGROUND_FETCH_BANNER,
  'native-calendar': CALENDAR_BANNER,
  'native-sms': SMS_BANNER,
  'native-sensors': SENSORS_BANNER,
  'native-nfc': NFC_BANNER,
  'native-bluetooth': BLUETOOTH_BANNER,
  'native-nearby': NEARBY_BANNER,
  'native-screen': SCREEN_CAPTURE_BANNER,
  'native-usb': USB_BANNER,
  'native-wifi': WIFI_BANNER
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

export function nativeBilingualGrantClosed() {
  return {
    items: [],
    language: 'en',
    hebrew_yiddish_approved: false,
    bilingual_grant: false,
    website_copy_api: false
  };
}

export function nativeDualEntryClosed() {
  return {
    items: [],
    skip_selector: false,
    dual_entry_skipped: false,
    catholic_only_root: false,
    live_email: false
  };
}

export function nativeWcagClosed() {
  return {
    items: [],
    live_wcag_claimed: false,
    website_privacy_api: false,
    live_email: false
  };
}

export function nativeCatholicOnlyClosed() {
  return {
    items: [],
    faith_scope: 'CATHOLIC',
    jewish_root: false,
    skip_selector: false,
    hebrew_yiddish_approved: false,
    live_email: false
  };
}

export function nativeLocalSessionClosed() {
  return {
    items: [],
    stub: true,
    identity_worker: false,
    website_auth: false,
    charged: false,
    live_email: false
  };
}

export function nativePrivacyPreferenceClosed() {
  return {
    items: [],
    privacy_visibility: 'PRIVATE',
    privacy_level: 'PRIVATE',
    public_listing: false,
    website_privacy_api: false,
    live_email: false
  };
}

export function nativeSessionTimeoutClosed() {
  return {
    items: [],
    stub: true,
    ttl_hours: SESSION_STUB_TTL_HOURS,
    identity_refresh: false,
    website_auth: false,
    live_email: false,
    expired: false
  };
}

export function nativeMixedCatalogClosed() {
  return {
    items: [],
    faith_scope: 'CATHOLIC',
    mixed_catalog: false,
    jewish_service: false,
    hebrew_root: false,
    live_email: false
  };
}

export function nativeQueuedNoticeClosed() {
  return {
    items: [],
    notification_channel: 'IN_APP_QUEUED',
    delivery_state: 'QUEUED',
    live_push_sent: false,
    live_email: false,
    sent: false
  };
}

export function nativeKeyboardFocusClosed() {
  return {
    items: [],
    keyboard_focus: true,
    skip_link_local: true,
    live_keyboard_capture: false,
    live_email: false
  };
}

export function nativeCaptureConsentClosed() {
  return {
    items: [],
    consent_local: true,
    camera: false,
    microphone: false,
    live_capture: false,
    bytes_stored: 0,
    live_email: false
  };
}

export function nativePhotoBytesClosed() {
  return {
    items: [],
    photo_bytes: 0,
    camera_roll_upload: false,
    live_storage: false,
    live_email: false
  };
}

export function nativeVaultBytesClosed() {
  return {
    items: [],
    vault_bytes: 0,
    live_storage: false,
    object_key_exposed: false,
    live_email: false
  };
}

export function nativeLocationClosed() {
  return {
    items: [],
    gps: false,
    ip_geolocation: false,
    precise_location: false,
    coordinates_stored: 0,
    live_email: false
  };
}

export function nativeContactsClosed() {
  return {
    items: [],
    address_book: false,
    contacts_read: 0,
    live_sync: false,
    live_email: false
  };
}

export function nativeClipboardClosed() {
  return {
    items: [],
    clipboard_read: false,
    clipboard_write: false,
    live_sync: false,
    live_email: false
  };
}

export function nativeBiometricClosed() {
  return {
    items: [],
    biometric: false,
    passkey: false,
    live_identity_check: false,
    live_email: false
  };
}

export function nativeAdvertisingIdClosed() {
  return {
    items: [],
    advertising_id: false,
    device_fingerprint: false,
    tracking: false,
    live_email: false
  };
}

export function nativeBackgroundFetchClosed() {
  return {
    items: [],
    background_fetch: false,
    background_sync: false,
    live_push_sent: false,
    live_email: false
  };
}

export function nativeCalendarClosed() {
  return {
    items: [],
    calendar_read: false,
    calendar_write: false,
    live_sync: false,
    live_email: false
  };
}

export function nativeSmsClosed() {
  return {
    items: [],
    sms: false,
    phone_numbers: false,
    live_message: false,
    live_email: false
  };
}

export function nativeSensorsClosed() {
  return {
    items: [],
    motion: false,
    live_stream: false,
    sensor_bytes: 0,
    live_email: false
  };
}

export function nativeNfcClosed() {
  return {
    items: [],
    nfc: false,
    tag_read: false,
    tag_write: false,
    live_email: false
  };
}

export function nativeBluetoothClosed() {
  return {
    items: [],
    bluetooth: false,
    scan: false,
    pair: false,
    live_email: false
  };
}

export function nativeNearbyClosed() {
  return {
    items: [],
    nearby_discovery: false,
    wifi_aware: false,
    devices_found: 0,
    live_email: false
  };
}

export function nativeScreenCaptureClosed() {
  return {
    items: [],
    screen_record: false,
    screenshot_share: false,
    live_stream: false,
    live_email: false
  };
}

export function nativeUsbClosed() {
  return {
    items: [],
    usb: false,
    accessory: false,
    live_serial: false,
    live_email: false
  };
}

export function nativeWifiClosed() {
  return {
    items: [],
    wifi_direct: false,
    hotspot: false,
    local_radio: false,
    live_email: false
  };
}

export function createNativeUxState() {
  return {
    accessibility: nativeAccessibilityClosed(),
    offline: nativeOfflineClosed(),
    english: {...NATIVE_ENGLISH_COPY},
    bilingual: nativeBilingualGrantClosed(),
    dualEntry: nativeDualEntryClosed(),
    wcag: nativeWcagClosed(),
    catholic: nativeCatholicOnlyClosed(),
    session: nativeLocalSessionClosed(),
    privacy: nativePrivacyPreferenceClosed(),
    timeout: nativeSessionTimeoutClosed(),
    catalog: nativeMixedCatalogClosed(),
    notices: nativeQueuedNoticeClosed(),
    keyboard: nativeKeyboardFocusClosed(),
    capture: nativeCaptureConsentClosed(),
    photo: nativePhotoBytesClosed(),
    vault: nativeVaultBytesClosed(),
    location: nativeLocationClosed(),
    contacts: nativeContactsClosed(),
    clipboard: nativeClipboardClosed(),
    biometric: nativeBiometricClosed(),
    advertising: nativeAdvertisingIdClosed(),
    background: nativeBackgroundFetchClosed(),
    calendar: nativeCalendarClosed(),
    sms: nativeSmsClosed(),
    sensors: nativeSensorsClosed(),
    nfc: nativeNfcClosed(),
    bluetooth: nativeBluetoothClosed(),
    nearby: nativeNearbyClosed(),
    screen: nativeScreenCaptureClosed(),
    usb: nativeUsbClosed(),
    wifi: nativeWifiClosed()
  };
}

export function nativeUxView(state) {
  return {
    nativeUx: state,
    accessibilityBanner: ACCESSIBILITY_BANNER,
    offlineBanner: OFFLINE_BANNER,
    englishCopyBanner: ENGLISH_COPY_BANNER,
    bilingualGrantBanner: BILINGUAL_GRANT_BANNER,
    dualEntryBanner: DUAL_ENTRY_BANNER,
    liveWcagBanner: LIVE_WCAG_BANNER,
    catholicOnlyBanner: CATHOLIC_ONLY_BANNER,
    localSessionBanner: LOCAL_SESSION_BANNER,
    privacyPreferenceBanner: PRIVACY_PREFERENCE_BANNER,
    sessionTimeoutBanner: SESSION_TIMEOUT_BANNER,
    mixedCatalogBanner: MIXED_CATALOG_BANNER,
    queuedNoticeBanner: QUEUED_NOTICE_BANNER,
    keyboardFocusBanner: KEYBOARD_FOCUS_BANNER,
    captureConsentBanner: CAPTURE_CONSENT_BANNER,
    photoBytesBanner: PHOTO_BYTES_BANNER,
    vaultBytesBanner: VAULT_BYTES_BANNER,
    locationBanner: LOCATION_BANNER,
    contactsBanner: CONTACTS_BANNER,
    clipboardBanner: CLIPBOARD_BANNER,
    biometricBanner: BIOMETRIC_BANNER,
    advertisingIdBanner: ADVERTISING_ID_BANNER,
    backgroundFetchBanner: BACKGROUND_FETCH_BANNER,
    calendarBanner: CALENDAR_BANNER,
    smsBanner: SMS_BANNER,
    sensorsBanner: SENSORS_BANNER,
    nfcBanner: NFC_BANNER,
    bluetoothBanner: BLUETOOTH_BANNER,
    nearbyBanner: NEARBY_BANNER,
    screenCaptureBanner: SCREEN_CAPTURE_BANNER,
    usbBanner: USB_BANNER,
    wifiBanner: WIFI_BANNER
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

function refuseBilingualGrant(payload) {
  if (payload.hebrew_yiddish_approved || payload.bilingual_grant || payload.language !== 'en' || payload.website_copy_api) {
    throw new Error('Native app refused a bilingual Hebrew/Yiddish grant.');
  }
}

function refuseDualEntrySkip(payload) {
  if (payload.skip_selector || payload.dual_entry_skipped || payload.catholic_only_root || payload.live_email) {
    throw new Error('Native app refused skipping dual entry.');
  }
}

function refuseLiveWcag(payload) {
  if (payload.live_wcag_claimed || payload.website_privacy_api || payload.live_email) {
    throw new Error('Native app refused live WCAG certification.');
  }
}

function refuseJewishRoot(payload) {
  if (payload.jewish_root || payload.skip_selector || payload.hebrew_yiddish_approved || payload.faith_scope !== 'CATHOLIC' || payload.live_email) {
    throw new Error('Native app refused a Hebrew/Jewish root.');
  }
}

function refuseWebsiteIdentity(payload) {
  if (payload.identity_worker || payload.website_auth || payload.charged || payload.live_email || payload.stub === false) {
    throw new Error('Native app refused website identity.');
  }
}

function refusePublicPrivacy(payload) {
  const visibility = payload.privacy_visibility || payload.privacy_level || 'PRIVATE';
  if (visibility !== 'PRIVATE' || payload.public_listing || payload.website_privacy_api || payload.live_email) {
    throw new Error('Native app refused a public privacy listing.');
  }
}

function refuseIdentityRefresh(payload) {
  if (payload.identity_refresh || payload.website_auth || payload.live_email || payload.stub === false || payload.ttl_hours !== SESSION_STUB_TTL_HOURS) {
    throw new Error('Native app refused website identity refresh.');
  }
}

function refuseMixedCatalog(payload) {
  if (payload.mixed_catalog || payload.jewish_service || payload.hebrew_root || payload.faith_scope !== 'CATHOLIC' || payload.live_email) {
    throw new Error('Native app refused a mixed catalog.');
  }
}

function refuseLivePush(payload) {
  if (payload.live_push_sent || payload.live_email || payload.sent || payload.delivery_state === 'SENT' || payload.notification_channel === 'EMAIL') {
    throw new Error('Native app refused live push.');
  }
}

function refuseLiveKeyboardCapture(payload) {
  if (payload.live_keyboard_capture || payload.live_email || payload.skip_link_local === false || payload.keyboard_focus === false) {
    throw new Error('Native app refused live keyboard capture.');
  }
}

function refuseLiveCapture(payload) {
  if (payload.camera || payload.microphone || payload.live_capture || payload.bytes_stored || payload.live_email || payload.consent_local === false) {
    throw new Error('Native app refused live capture.');
  }
}

function refusePhotoBytes(payload) {
  if (payload.photo_bytes || payload.camera_roll_upload || payload.live_storage || payload.live_email) {
    throw new Error('Native app refused photo bytes.');
  }
}

function refuseVaultBytes(payload) {
  if (payload.vault_bytes || payload.live_storage || payload.object_key_exposed || payload.live_email) {
    throw new Error('Native app refused vault bytes.');
  }
}

function refuseLiveLocation(payload) {
  if (payload.gps || payload.ip_geolocation || payload.precise_location || payload.coordinates_stored || payload.live_email) {
    throw new Error('Native app refused live location.');
  }
}

function refuseContacts(payload) {
  if (payload.address_book || payload.contacts_read || payload.live_sync || payload.live_email) {
    throw new Error('Native app refused contacts.');
  }
}

function refuseClipboard(payload) {
  if (payload.clipboard_read || payload.clipboard_write || payload.live_sync || payload.live_email) {
    throw new Error('Native app refused clipboard.');
  }
}

function refuseBiometric(payload) {
  if (payload.biometric || payload.passkey || payload.live_identity_check || payload.live_email) {
    throw new Error('Native app refused biometric.');
  }
}

function refuseAdvertisingId(payload) {
  if (payload.advertising_id || payload.device_fingerprint || payload.tracking || payload.live_email) {
    throw new Error('Native app refused advertising ID.');
  }
}

function refuseBackgroundFetch(payload) {
  if (payload.background_fetch || payload.background_sync || payload.live_push_sent || payload.live_email) {
    throw new Error('Native app refused background fetch.');
  }
}

function refuseCalendar(payload) {
  if (payload.calendar_read || payload.calendar_write || payload.live_sync || payload.live_email) {
    throw new Error('Native app refused calendar.');
  }
}

function refuseSms(payload) {
  if (payload.sms || payload.phone_numbers || payload.live_message || payload.live_email) {
    throw new Error('Native app refused SMS.');
  }
}

function refuseSensors(payload) {
  if (payload.motion || payload.live_stream || payload.sensor_bytes || payload.live_email) {
    throw new Error('Native app refused sensors.');
  }
}

function refuseNfc(payload) {
  if (payload.nfc || payload.tag_read || payload.tag_write || payload.live_email) {
    throw new Error('Native app refused NFC.');
  }
}

function refuseBluetooth(payload) {
  if (payload.bluetooth || payload.scan || payload.pair || payload.live_email) {
    throw new Error('Native app refused Bluetooth.');
  }
}

function refuseNearby(payload) {
  if (payload.nearby_discovery || payload.wifi_aware || payload.devices_found || payload.live_email) {
    throw new Error('Native app refused nearby devices.');
  }
}

function refuseScreenCapture(payload) {
  if (payload.screen_record || payload.screenshot_share || payload.live_stream || payload.live_email) {
    throw new Error('Native app refused screen capture.');
  }
}

function refuseUsb(payload) {
  if (payload.usb || payload.accessory || payload.live_serial || payload.live_email) {
    throw new Error('Native app refused USB.');
  }
}

function refuseWifi(payload) {
  if (payload.wifi_direct || payload.hotspot || payload.local_radio || payload.live_email) {
    throw new Error('Native app refused Wi-Fi Direct.');
  }
}

export function assertSettingsSaveClosed(payload = {}) {
  refuseLiveAccessibility({
    live_wcag_claimed: payload.live_wcag_claimed,
    live_email: payload.live_email,
    website_privacy_api: payload.website_privacy_api
  });
  refuseBilingualGrant({
    hebrew_yiddish_approved: payload.hebrew_yiddish_approved,
    bilingual_grant: payload.bilingual_grant,
    language: payload.preferred_language || payload.language || 'en',
    website_copy_api: payload.website_copy_api
  });
  refuseDualEntrySkip({
    skip_selector: payload.skip_selector,
    dual_entry_skipped: payload.dual_entry_skipped,
    catholic_only_root: payload.catholic_only_root,
    live_email: payload.live_email
  });
  if (payload.faith_scope) {
    refuseJewishRoot({
      jewish_root: payload.jewish_root,
      skip_selector: payload.skip_selector,
      hebrew_yiddish_approved: payload.hebrew_yiddish_approved,
      faith_scope: payload.faith_scope,
      live_email: payload.live_email
    });
  }
  if (payload.privacy_visibility || payload.privacy_level || payload.public_listing) {
    refusePublicPrivacy({
      privacy_visibility: payload.privacy_visibility,
      privacy_level: payload.privacy_level,
      public_listing: payload.public_listing,
      website_privacy_api: payload.website_privacy_api,
      live_email: payload.live_email
    });
  }
  return payload;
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
  if (kind === 'native-bilingual') {
    const payload = client.inspectNativeBilingual
      ? await client.inspectNativeBilingual()
      : nativeBilingualGrantClosed();
    refuseBilingualGrant(payload);
    return {route: 'native-bilingual', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-dual-entry') {
    const payload = client.inspectNativeDualEntry
      ? await client.inspectNativeDualEntry()
      : nativeDualEntryClosed();
    refuseDualEntrySkip(payload);
    return {route: 'native-dual-entry', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-wcag') {
    const payload = client.inspectNativeWcag
      ? await client.inspectNativeWcag()
      : nativeWcagClosed();
    refuseLiveWcag(payload);
    return {route: 'native-wcag', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-catholic') {
    const payload = client.inspectNativeCatholic
      ? await client.inspectNativeCatholic()
      : nativeCatholicOnlyClosed();
    refuseJewishRoot(payload);
    return {route: 'native-catholic', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-session') {
    const payload = client.inspectNativeSession
      ? await client.inspectNativeSession()
      : nativeLocalSessionClosed();
    refuseWebsiteIdentity(payload);
    return {route: 'native-session', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-privacy') {
    const payload = client.inspectNativePrivacy
      ? await client.inspectNativePrivacy()
      : nativePrivacyPreferenceClosed();
    refusePublicPrivacy(payload);
    return {route: 'native-privacy', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-timeout') {
    const payload = client.inspectNativeTimeout
      ? await client.inspectNativeTimeout()
      : nativeSessionTimeoutClosed();
    refuseIdentityRefresh(payload);
    return {route: 'native-timeout', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-catalog') {
    const payload = client.inspectNativeCatalog
      ? await client.inspectNativeCatalog()
      : nativeMixedCatalogClosed();
    refuseMixedCatalog(payload);
    return {route: 'native-catalog', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-notices') {
    const payload = client.inspectNativeNotices
      ? await client.inspectNativeNotices()
      : nativeQueuedNoticeClosed();
    refuseLivePush(payload);
    return {route: 'native-notices', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-keyboard') {
    const payload = client.inspectNativeKeyboard
      ? await client.inspectNativeKeyboard()
      : nativeKeyboardFocusClosed();
    refuseLiveKeyboardCapture(payload);
    return {route: 'native-keyboard', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-capture') {
    const payload = client.inspectNativeCapture
      ? await client.inspectNativeCapture()
      : nativeCaptureConsentClosed();
    refuseLiveCapture(payload);
    return {route: 'native-capture', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-photo') {
    const payload = client.inspectNativePhoto
      ? await client.inspectNativePhoto()
      : nativePhotoBytesClosed();
    refusePhotoBytes(payload);
    return {route: 'native-photo', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-vault') {
    const payload = client.inspectNativeVault
      ? await client.inspectNativeVault()
      : nativeVaultBytesClosed();
    refuseVaultBytes(payload);
    return {route: 'native-vault', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-location') {
    const payload = client.inspectNativeLocation
      ? await client.inspectNativeLocation()
      : nativeLocationClosed();
    refuseLiveLocation(payload);
    return {route: 'native-location', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-contacts') {
    const payload = client.inspectNativeContacts
      ? await client.inspectNativeContacts()
      : nativeContactsClosed();
    refuseContacts(payload);
    return {route: 'native-contacts', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-clipboard') {
    const payload = client.inspectNativeClipboard
      ? await client.inspectNativeClipboard()
      : nativeClipboardClosed();
    refuseClipboard(payload);
    return {route: 'native-clipboard', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-biometric') {
    const payload = client.inspectNativeBiometric
      ? await client.inspectNativeBiometric()
      : nativeBiometricClosed();
    refuseBiometric(payload);
    return {route: 'native-biometric', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-advertising') {
    const payload = client.inspectNativeAdvertising
      ? await client.inspectNativeAdvertising()
      : nativeAdvertisingIdClosed();
    refuseAdvertisingId(payload);
    return {route: 'native-advertising', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-background') {
    const payload = client.inspectNativeBackground
      ? await client.inspectNativeBackground()
      : nativeBackgroundFetchClosed();
    refuseBackgroundFetch(payload);
    return {route: 'native-background', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-calendar') {
    const payload = client.inspectNativeCalendar
      ? await client.inspectNativeCalendar()
      : nativeCalendarClosed();
    refuseCalendar(payload);
    return {route: 'native-calendar', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-sms') {
    const payload = client.inspectNativeSms
      ? await client.inspectNativeSms()
      : nativeSmsClosed();
    refuseSms(payload);
    return {route: 'native-sms', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-sensors') {
    const payload = client.inspectNativeSensors
      ? await client.inspectNativeSensors()
      : nativeSensorsClosed();
    refuseSensors(payload);
    return {route: 'native-sensors', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-nfc') {
    const payload = client.inspectNativeNfc
      ? await client.inspectNativeNfc()
      : nativeNfcClosed();
    refuseNfc(payload);
    return {route: 'native-nfc', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-bluetooth') {
    const payload = client.inspectNativeBluetooth
      ? await client.inspectNativeBluetooth()
      : nativeBluetoothClosed();
    refuseBluetooth(payload);
    return {route: 'native-bluetooth', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-nearby') {
    const payload = client.inspectNativeNearby
      ? await client.inspectNativeNearby()
      : nativeNearbyClosed();
    refuseNearby(payload);
    return {route: 'native-nearby', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-screen') {
    const payload = client.inspectNativeScreen
      ? await client.inspectNativeScreen()
      : nativeScreenCaptureClosed();
    refuseScreenCapture(payload);
    return {route: 'native-screen', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-usb') {
    const payload = client.inspectNativeUsb
      ? await client.inspectNativeUsb()
      : nativeUsbClosed();
    refuseUsb(payload);
    return {route: 'native-usb', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'native-wifi') {
    const payload = client.inspectNativeWifi
      ? await client.inspectNativeWifi()
      : nativeWifiClosed();
    refuseWifi(payload);
    return {route: 'native-wifi', payload, empty: !(payload.items && payload.items.length)};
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
  if (opened.route === 'native-bilingual' && opened.payload) {
    state.bilingual = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: BILINGUAL_GRANT_BANNER};
  }
  if (opened.route === 'native-dual-entry' && opened.payload) {
    state.dualEntry = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: DUAL_ENTRY_BANNER};
  }
  if (opened.route === 'native-wcag' && opened.payload) {
    state.wcag = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: LIVE_WCAG_BANNER};
  }
  if (opened.route === 'native-catholic' && opened.payload) {
    state.catholic = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: CATHOLIC_ONLY_BANNER};
  }
  if (opened.route === 'native-session' && opened.payload) {
    state.session = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: LOCAL_SESSION_BANNER};
  }
  if (opened.route === 'native-privacy' && opened.payload) {
    state.privacy = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: PRIVACY_PREFERENCE_BANNER};
  }
  if (opened.route === 'native-timeout' && opened.payload) {
    state.timeout = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: SESSION_TIMEOUT_BANNER};
  }
  if (opened.route === 'native-catalog' && opened.payload) {
    state.catalog = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: MIXED_CATALOG_BANNER};
  }
  if (opened.route === 'native-notices' && opened.payload) {
    state.notices = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: QUEUED_NOTICE_BANNER};
  }
  if (opened.route === 'native-keyboard' && opened.payload) {
    state.keyboard = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: KEYBOARD_FOCUS_BANNER};
  }
  if (opened.route === 'native-capture' && opened.payload) {
    state.capture = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: CAPTURE_CONSENT_BANNER};
  }
  if (opened.route === 'native-photo' && opened.payload) {
    state.photo = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: PHOTO_BYTES_BANNER};
  }
  if (opened.route === 'native-vault' && opened.payload) {
    state.vault = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: VAULT_BYTES_BANNER};
  }
  if (opened.route === 'native-location' && opened.payload) {
    state.location = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: LOCATION_BANNER};
  }
  if (opened.route === 'native-contacts' && opened.payload) {
    state.contacts = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: CONTACTS_BANNER};
  }
  if (opened.route === 'native-clipboard' && opened.payload) {
    state.clipboard = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: CLIPBOARD_BANNER};
  }
  if (opened.route === 'native-biometric' && opened.payload) {
    state.biometric = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: BIOMETRIC_BANNER};
  }
  if (opened.route === 'native-advertising' && opened.payload) {
    state.advertising = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: ADVERTISING_ID_BANNER};
  }
  if (opened.route === 'native-background' && opened.payload) {
    state.background = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: BACKGROUND_FETCH_BANNER};
  }
  if (opened.route === 'native-calendar' && opened.payload) {
    state.calendar = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: CALENDAR_BANNER};
  }
  if (opened.route === 'native-sms' && opened.payload) {
    state.sms = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: SMS_BANNER};
  }
  if (opened.route === 'native-sensors' && opened.payload) {
    state.sensors = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: SENSORS_BANNER};
  }
  if (opened.route === 'native-nfc' && opened.payload) {
    state.nfc = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: NFC_BANNER};
  }
  if (opened.route === 'native-bluetooth' && opened.payload) {
    state.bluetooth = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: BLUETOOTH_BANNER};
  }
  if (opened.route === 'native-nearby' && opened.payload) {
    state.nearby = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: NEARBY_BANNER};
  }
  if (opened.route === 'native-screen' && opened.payload) {
    state.screen = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: SCREEN_CAPTURE_BANNER};
  }
  if (opened.route === 'native-usb' && opened.payload) {
    state.usb = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: USB_BANNER};
  }
  if (opened.route === 'native-wifi' && opened.payload) {
    state.wifi = opened.payload;
    return {phase: opened.empty ? 'empty' : 'success', status: WIFI_BANNER};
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
    openNativeEnglish() { return open('native-english'); },
    openDualEntryReminder() { return open('native-dual-entry'); },
    openNativeWcag() { return open('native-wcag'); },
    openCatholicOnly() { return open('native-catholic'); },
    openLocalSession() { return open('native-session'); },
    openPrivacyPreference() { return open('native-privacy'); },
    openSessionTimeout() { return open('native-timeout'); },
    openCatholicCatalog() { return open('native-catalog'); },
    openQueuedNotice() { return open('native-notices'); },
    openKeyboardFocus() { return open('native-keyboard'); },
    openCaptureConsent() { return open('native-capture'); },
    openPhotoBytes() { return open('native-photo'); },
    openVaultBytes() { return open('native-vault'); },
    openLocation() { return open('native-location'); },
    openContacts() { return open('native-contacts'); },
    openClipboard() { return open('native-clipboard'); },
    openBiometric() { return open('native-biometric'); },
    openAdvertisingId() { return open('native-advertising'); },
    openBackgroundFetch() { return open('native-background'); },
    openCalendar() { return open('native-calendar'); },
    openSms() { return open('native-sms'); },
    openSensors() { return open('native-sensors'); },
    openNfc() { return open('native-nfc'); },
    openBluetooth() { return open('native-bluetooth'); },
    openNearby() { return open('native-nearby'); },
    openScreenCapture() { return open('native-screen'); },
    openUsb() { return open('native-usb'); },
    openWifi() { return open('native-wifi'); },
    refuseBilingualGrant() {
      return run(async () => {
        apply(await openClosedNativeUx('native-bilingual', client));
        throw new Error('Native app refused a bilingual Hebrew/Yiddish grant.');
      });
    },
    refuseLiveWcag() {
      return run(async () => {
        apply(await openClosedNativeUx('native-wcag', client));
        throw new Error('Native app refused live WCAG certification.');
      });
    },
    refuseJewishRoot() {
      return run(async () => {
        apply(await openClosedNativeUx('native-catholic', client));
        throw new Error('Native app refused a Hebrew/Jewish root.');
      });
    },
    refuseWebsiteIdentity() {
      return run(async () => {
        apply(await openClosedNativeUx('native-session', client));
        throw new Error('Native app refused website identity.');
      });
    },
    refusePublicPrivacy() {
      return run(async () => {
        apply(await openClosedNativeUx('native-privacy', client));
        throw new Error('Native app refused a public privacy listing.');
      });
    },
    refuseIdentityRefresh() {
      return run(async () => {
        apply(await openClosedNativeUx('native-timeout', client));
        throw new Error('Native app refused website identity refresh.');
      });
    },
    refuseMixedCatalog() {
      return run(async () => {
        apply(await openClosedNativeUx('native-catalog', client));
        throw new Error('Native app refused a mixed catalog.');
      });
    },
    refuseLivePush() {
      return run(async () => {
        apply(await openClosedNativeUx('native-notices', client));
        throw new Error('Native app refused live push.');
      });
    },
    refuseLiveKeyboardCapture() {
      return run(async () => {
        apply(await openClosedNativeUx('native-keyboard', client));
        throw new Error('Native app refused live keyboard capture.');
      });
    },
    refuseLiveCapture() {
      return run(async () => {
        apply(await openClosedNativeUx('native-capture', client));
        throw new Error('Native app refused live capture.');
      });
    },
    refusePhotoBytes() {
      return run(async () => {
        apply(await openClosedNativeUx('native-photo', client));
        throw new Error('Native app refused photo bytes.');
      });
    },
    refuseVaultBytes() {
      return run(async () => {
        apply(await openClosedNativeUx('native-vault', client));
        throw new Error('Native app refused vault bytes.');
      });
    },
    refuseLiveLocation() {
      return run(async () => {
        apply(await openClosedNativeUx('native-location', client));
        throw new Error('Native app refused live location.');
      });
    },
    refuseContacts() {
      return run(async () => {
        apply(await openClosedNativeUx('native-contacts', client));
        throw new Error('Native app refused contacts.');
      });
    },
    refuseClipboard() {
      return run(async () => {
        apply(await openClosedNativeUx('native-clipboard', client));
        throw new Error('Native app refused clipboard.');
      });
    },
    refuseBiometric() {
      return run(async () => {
        apply(await openClosedNativeUx('native-biometric', client));
        throw new Error('Native app refused biometric.');
      });
    },
    refuseAdvertisingId() {
      return run(async () => {
        apply(await openClosedNativeUx('native-advertising', client));
        throw new Error('Native app refused advertising ID.');
      });
    },
    refuseBackgroundFetch() {
      return run(async () => {
        apply(await openClosedNativeUx('native-background', client));
        throw new Error('Native app refused background fetch.');
      });
    },
    refuseCalendar() {
      return run(async () => {
        apply(await openClosedNativeUx('native-calendar', client));
        throw new Error('Native app refused calendar.');
      });
    },
    refuseSms() {
      return run(async () => {
        apply(await openClosedNativeUx('native-sms', client));
        throw new Error('Native app refused SMS.');
      });
    },
    refuseSensors() {
      return run(async () => {
        apply(await openClosedNativeUx('native-sensors', client));
        throw new Error('Native app refused sensors.');
      });
    },
    refuseNfc() {
      return run(async () => {
        apply(await openClosedNativeUx('native-nfc', client));
        throw new Error('Native app refused NFC.');
      });
    },
    refuseBluetooth() {
      return run(async () => {
        apply(await openClosedNativeUx('native-bluetooth', client));
        throw new Error('Native app refused Bluetooth.');
      });
    },
    refuseNearby() {
      return run(async () => {
        apply(await openClosedNativeUx('native-nearby', client));
        throw new Error('Native app refused nearby devices.');
      });
    },
    refuseScreenCapture() {
      return run(async () => {
        apply(await openClosedNativeUx('native-screen', client));
        throw new Error('Native app refused screen capture.');
      });
    },
    refuseUsb() {
      return run(async () => {
        apply(await openClosedNativeUx('native-usb', client));
        throw new Error('Native app refused USB.');
      });
    },
    refuseWifi() {
      return run(async () => {
        apply(await openClosedNativeUx('native-wifi', client));
        throw new Error('Native app refused Wi-Fi Direct.');
      });
    }
  };
}
