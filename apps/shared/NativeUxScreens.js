import {Body, Muted, PrimaryButton} from './NativeChrome.js';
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
  LIVE_WCAG_BANNER,
  LOCAL_SESSION_BANNER,
  KEYBOARD_FOCUS_BANNER,
  LOCATION_BANNER,
  MIXED_CATALOG_BANNER,
  NEARBY_BANNER,
  NFC_BANNER,
  NATIVE_UX_EMPTY,
  SCREEN_CAPTURE_BANNER,
  OFFLINE_BANNER,
  PHOTO_BYTES_BANNER,
  PRIVACY_PREFERENCE_BANNER,
  QUEUED_NOTICE_BANNER,
  SENSORS_BANNER,
  SESSION_TIMEOUT_BANNER,
  SMS_BANNER,
  USB_BANNER,
  VAULT_BYTES_BANNER,
  WIFI_BANNER
} from './native-ux-overlay.mjs';

export function NativeUxScreens({view, run, shell, backLabel, onBack}) {
  if (view.route === 'native-accessibility') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-accessibility']}</Body>
        <Muted>{view.status || ACCESSIBILITY_BANNER}</Muted>
        <Muted>{`large text: ${String(Boolean(view.nativeUx?.accessibility?.large_text))} · high contrast: ${String(Boolean(view.nativeUx?.accessibility?.high_contrast))} · reduce motion: ${String(Boolean(view.nativeUx?.accessibility?.reduce_motion))} · skip link: ${String(Boolean(view.nativeUx?.accessibility?.skip_link_local))} · live WCAG: ${String(Boolean(view.nativeUx?.accessibility?.live_wcag_claimed))}`}</Muted>
        <PrimaryButton label="Refuse website privacy accessibility" onPress={() => run(() => shell.refusePrivacyAccessibility())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-offline') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-offline']}</Body>
        <Muted>{view.status || OFFLINE_BANNER}</Muted>
        <Muted>{`queued only: ${String(Boolean(view.nativeUx?.offline?.queued_only))} · live push: ${String(Boolean(view.nativeUx?.offline?.live_push_sent))} · live email: ${String(Boolean(view.nativeUx?.offline?.live_email))} · live sync: ${String(Boolean(view.nativeUx?.offline?.live_sync))}`}</Muted>
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-english') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-english']}</Body>
        <Muted>{view.status || ENGLISH_COPY_BANNER}</Muted>
        <Muted>{`language: ${view.nativeUx?.english?.language || 'en'} · Sarahian: ${view.nativeUx?.english?.rosary_name || 'Sarahian Rosary'} · Hebrew/Yiddish approved: ${String(Boolean(view.nativeUx?.english?.hebrew_yiddish_approved))}`}</Muted>
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-bilingual') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-bilingual']}</Body>
        <Muted>{view.status || BILINGUAL_GRANT_BANNER}</Muted>
        <Muted>{`language: ${view.nativeUx?.bilingual?.language || 'en'} · bilingual grant: ${String(Boolean(view.nativeUx?.bilingual?.bilingual_grant))} · Hebrew/Yiddish approved: ${String(Boolean(view.nativeUx?.bilingual?.hebrew_yiddish_approved))}`}</Muted>
        <PrimaryButton label="Refuse bilingual Hebrew/Yiddish grant" onPress={() => run(() => shell.refuseBilingualGrant())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-dual-entry') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-dual-entry']}</Body>
        <Muted>{view.status || DUAL_ENTRY_BANNER}</Muted>
        <Muted>{`skip selector: ${String(Boolean(view.nativeUx?.dualEntry?.skip_selector))} · dual entry skipped: ${String(Boolean(view.nativeUx?.dualEntry?.dual_entry_skipped))} · Catholic-only root: ${String(Boolean(view.nativeUx?.dualEntry?.catholic_only_root))}`}</Muted>
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-wcag') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-wcag']}</Body>
        <Muted>{view.status || LIVE_WCAG_BANNER}</Muted>
        <Muted>{`live WCAG: ${String(Boolean(view.nativeUx?.wcag?.live_wcag_claimed))} · website privacy API: ${String(Boolean(view.nativeUx?.wcag?.website_privacy_api))}`}</Muted>
        <PrimaryButton label="Refuse live WCAG certification" onPress={() => run(() => shell.refuseLiveWcag())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-catholic') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-catholic']}</Body>
        <Muted>{view.status || CATHOLIC_ONLY_BANNER}</Muted>
        <Muted>{`faith: ${view.nativeUx?.catholic?.faith_scope || 'CATHOLIC'} · Jewish root: ${String(Boolean(view.nativeUx?.catholic?.jewish_root))} · skip selector: ${String(Boolean(view.nativeUx?.catholic?.skip_selector))}`}</Muted>
        <PrimaryButton label="Refuse Hebrew/Jewish root" onPress={() => run(() => shell.refuseJewishRoot())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-session') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-session']}</Body>
        <Muted>{view.status || LOCAL_SESSION_BANNER}</Muted>
        <Muted>{`stub: ${String(Boolean(view.nativeUx?.session?.stub))} · identity worker: ${String(Boolean(view.nativeUx?.session?.identity_worker))} · website auth: ${String(Boolean(view.nativeUx?.session?.website_auth))}`}</Muted>
        <PrimaryButton label="Refuse website identity" onPress={() => run(() => shell.refuseWebsiteIdentity())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-privacy') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-privacy']}</Body>
        <Muted>{view.status || PRIVACY_PREFERENCE_BANNER}</Muted>
        <Muted>{`privacy: ${view.nativeUx?.privacy?.privacy_visibility || 'PRIVATE'} · public listing: ${String(Boolean(view.nativeUx?.privacy?.public_listing))} · website privacy API: ${String(Boolean(view.nativeUx?.privacy?.website_privacy_api))}`}</Muted>
        <PrimaryButton label="Refuse public privacy listing" onPress={() => run(() => shell.refusePublicPrivacy())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-timeout') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-timeout']}</Body>
        <Muted>{view.status || SESSION_TIMEOUT_BANNER}</Muted>
        <Muted>{`ttl hours: ${view.nativeUx?.timeout?.ttl_hours ?? 12} · identity refresh: ${String(Boolean(view.nativeUx?.timeout?.identity_refresh))} · website auth: ${String(Boolean(view.nativeUx?.timeout?.website_auth))}`}</Muted>
        <PrimaryButton label="Refuse website identity refresh" onPress={() => run(() => shell.refuseIdentityRefresh())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-catalog') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-catalog']}</Body>
        <Muted>{view.status || MIXED_CATALOG_BANNER}</Muted>
        <Muted>{`faith: ${view.nativeUx?.catalog?.faith_scope || 'CATHOLIC'} · mixed catalog: ${String(Boolean(view.nativeUx?.catalog?.mixed_catalog))} · Jewish service: ${String(Boolean(view.nativeUx?.catalog?.jewish_service))}`}</Muted>
        <PrimaryButton label="Refuse mixed catalog" onPress={() => run(() => shell.refuseMixedCatalog())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-notices') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-notices']}</Body>
        <Muted>{view.status || QUEUED_NOTICE_BANNER}</Muted>
        <Muted>{`channel: ${view.nativeUx?.notices?.notification_channel || 'IN_APP_QUEUED'} · delivery: ${view.nativeUx?.notices?.delivery_state || 'QUEUED'} · live push: ${String(Boolean(view.nativeUx?.notices?.live_push_sent))}`}</Muted>
        <PrimaryButton label="Refuse live push" onPress={() => run(() => shell.refuseLivePush())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-keyboard') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-keyboard']}</Body>
        <Muted>{view.status || KEYBOARD_FOCUS_BANNER}</Muted>
        <Muted>{`keyboard focus: ${String(Boolean(view.nativeUx?.keyboard?.keyboard_focus))} · skip link: ${String(Boolean(view.nativeUx?.keyboard?.skip_link_local))} · live capture: ${String(Boolean(view.nativeUx?.keyboard?.live_keyboard_capture))}`}</Muted>
        <PrimaryButton label="Refuse live keyboard capture" onPress={() => run(() => shell.refuseLiveKeyboardCapture())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-capture') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-capture']}</Body>
        <Muted>{view.status || CAPTURE_CONSENT_BANNER}</Muted>
        <Muted>{`consent local: ${String(Boolean(view.nativeUx?.capture?.consent_local))} · camera: ${String(Boolean(view.nativeUx?.capture?.camera))} · microphone: ${String(Boolean(view.nativeUx?.capture?.microphone))} · bytes: ${view.nativeUx?.capture?.bytes_stored || 0}`}</Muted>
        <PrimaryButton label="Refuse live capture" onPress={() => run(() => shell.refuseLiveCapture())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-photo') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-photo']}</Body>
        <Muted>{view.status || PHOTO_BYTES_BANNER}</Muted>
        <Muted>{`photo bytes: ${view.nativeUx?.photo?.photo_bytes || 0} · camera roll: ${String(Boolean(view.nativeUx?.photo?.camera_roll_upload))} · live storage: ${String(Boolean(view.nativeUx?.photo?.live_storage))}`}</Muted>
        <PrimaryButton label="Refuse photo bytes" onPress={() => run(() => shell.refusePhotoBytes())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-vault') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-vault']}</Body>
        <Muted>{view.status || VAULT_BYTES_BANNER}</Muted>
        <Muted>{`vault bytes: ${view.nativeUx?.vault?.vault_bytes || 0} · live storage: ${String(Boolean(view.nativeUx?.vault?.live_storage))} · object key: ${String(Boolean(view.nativeUx?.vault?.object_key_exposed))}`}</Muted>
        <PrimaryButton label="Refuse vault bytes" onPress={() => run(() => shell.refuseVaultBytes())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-location') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-location']}</Body>
        <Muted>{view.status || LOCATION_BANNER}</Muted>
        <Muted>{`gps: ${String(Boolean(view.nativeUx?.location?.gps))} · ip geolocation: ${String(Boolean(view.nativeUx?.location?.ip_geolocation))} · precise: ${String(Boolean(view.nativeUx?.location?.precise_location))} · coordinates: ${view.nativeUx?.location?.coordinates_stored || 0}`}</Muted>
        <PrimaryButton label="Refuse live location" onPress={() => run(() => shell.refuseLiveLocation())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-contacts') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-contacts']}</Body>
        <Muted>{view.status || CONTACTS_BANNER}</Muted>
        <Muted>{`address book: ${String(Boolean(view.nativeUx?.contacts?.address_book))} · contacts read: ${view.nativeUx?.contacts?.contacts_read || 0} · live sync: ${String(Boolean(view.nativeUx?.contacts?.live_sync))}`}</Muted>
        <PrimaryButton label="Refuse contacts" onPress={() => run(() => shell.refuseContacts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-clipboard') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-clipboard']}</Body>
        <Muted>{view.status || CLIPBOARD_BANNER}</Muted>
        <Muted>{`clipboard read: ${String(Boolean(view.nativeUx?.clipboard?.clipboard_read))} · clipboard write: ${String(Boolean(view.nativeUx?.clipboard?.clipboard_write))} · live sync: ${String(Boolean(view.nativeUx?.clipboard?.live_sync))}`}</Muted>
        <PrimaryButton label="Refuse clipboard" onPress={() => run(() => shell.refuseClipboard())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-biometric') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-biometric']}</Body>
        <Muted>{view.status || BIOMETRIC_BANNER}</Muted>
        <Muted>{`biometric: ${String(Boolean(view.nativeUx?.biometric?.biometric))} · passkey: ${String(Boolean(view.nativeUx?.biometric?.passkey))} · live identity: ${String(Boolean(view.nativeUx?.biometric?.live_identity_check))}`}</Muted>
        <PrimaryButton label="Refuse biometric" onPress={() => run(() => shell.refuseBiometric())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-advertising') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-advertising']}</Body>
        <Muted>{view.status || ADVERTISING_ID_BANNER}</Muted>
        <Muted>{`advertising id: ${String(Boolean(view.nativeUx?.advertising?.advertising_id))} · fingerprint: ${String(Boolean(view.nativeUx?.advertising?.device_fingerprint))} · tracking: ${String(Boolean(view.nativeUx?.advertising?.tracking))}`}</Muted>
        <PrimaryButton label="Refuse advertising ID" onPress={() => run(() => shell.refuseAdvertisingId())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-background') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-background']}</Body>
        <Muted>{view.status || BACKGROUND_FETCH_BANNER}</Muted>
        <Muted>{`background fetch: ${String(Boolean(view.nativeUx?.background?.background_fetch))} · background sync: ${String(Boolean(view.nativeUx?.background?.background_sync))} · live push: ${String(Boolean(view.nativeUx?.background?.live_push_sent))}`}</Muted>
        <PrimaryButton label="Refuse background fetch" onPress={() => run(() => shell.refuseBackgroundFetch())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-calendar') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-calendar']}</Body>
        <Muted>{view.status || CALENDAR_BANNER}</Muted>
        <Muted>{`calendar read: ${String(Boolean(view.nativeUx?.calendar?.calendar_read))} · calendar write: ${String(Boolean(view.nativeUx?.calendar?.calendar_write))} · live sync: ${String(Boolean(view.nativeUx?.calendar?.live_sync))}`}</Muted>
        <PrimaryButton label="Refuse calendar" onPress={() => run(() => shell.refuseCalendar())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-sms') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-sms']}</Body>
        <Muted>{view.status || SMS_BANNER}</Muted>
        <Muted>{`sms: ${String(Boolean(view.nativeUx?.sms?.sms))} · phone numbers: ${String(Boolean(view.nativeUx?.sms?.phone_numbers))} · live message: ${String(Boolean(view.nativeUx?.sms?.live_message))}`}</Muted>
        <PrimaryButton label="Refuse SMS" onPress={() => run(() => shell.refuseSms())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-sensors') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-sensors']}</Body>
        <Muted>{view.status || SENSORS_BANNER}</Muted>
        <Muted>{`motion: ${String(Boolean(view.nativeUx?.sensors?.motion))} · live stream: ${String(Boolean(view.nativeUx?.sensors?.live_stream))} · sensor bytes: ${view.nativeUx?.sensors?.sensor_bytes || 0}`}</Muted>
        <PrimaryButton label="Refuse sensors" onPress={() => run(() => shell.refuseSensors())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-nfc') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-nfc']}</Body>
        <Muted>{view.status || NFC_BANNER}</Muted>
        <Muted>{`nfc: ${String(Boolean(view.nativeUx?.nfc?.nfc))} · tag read: ${String(Boolean(view.nativeUx?.nfc?.tag_read))} · tag write: ${String(Boolean(view.nativeUx?.nfc?.tag_write))}`}</Muted>
        <PrimaryButton label="Refuse NFC" onPress={() => run(() => shell.refuseNfc())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-bluetooth') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-bluetooth']}</Body>
        <Muted>{view.status || BLUETOOTH_BANNER}</Muted>
        <Muted>{`bluetooth: ${String(Boolean(view.nativeUx?.bluetooth?.bluetooth))} · scan: ${String(Boolean(view.nativeUx?.bluetooth?.scan))} · pair: ${String(Boolean(view.nativeUx?.bluetooth?.pair))}`}</Muted>
        <PrimaryButton label="Refuse Bluetooth" onPress={() => run(() => shell.refuseBluetooth())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-nearby') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-nearby']}</Body>
        <Muted>{view.status || NEARBY_BANNER}</Muted>
        <Muted>{`nearby discovery: ${String(Boolean(view.nativeUx?.nearby?.nearby_discovery))} · wifi aware: ${String(Boolean(view.nativeUx?.nearby?.wifi_aware))} · devices found: ${view.nativeUx?.nearby?.devices_found || 0}`}</Muted>
        <PrimaryButton label="Refuse nearby devices" onPress={() => run(() => shell.refuseNearby())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-screen') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-screen']}</Body>
        <Muted>{view.status || SCREEN_CAPTURE_BANNER}</Muted>
        <Muted>{`screen record: ${String(Boolean(view.nativeUx?.screen?.screen_record))} · screenshot share: ${String(Boolean(view.nativeUx?.screen?.screenshot_share))} · live stream: ${String(Boolean(view.nativeUx?.screen?.live_stream))}`}</Muted>
        <PrimaryButton label="Refuse screen capture" onPress={() => run(() => shell.refuseScreenCapture())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-usb') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-usb']}</Body>
        <Muted>{view.status || USB_BANNER}</Muted>
        <Muted>{`usb: ${String(Boolean(view.nativeUx?.usb?.usb))} · accessory: ${String(Boolean(view.nativeUx?.usb?.accessory))} · live serial: ${String(Boolean(view.nativeUx?.usb?.live_serial))}`}</Muted>
        <PrimaryButton label="Refuse USB" onPress={() => run(() => shell.refuseUsb())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'native-wifi') {
    return (
      <>
        <Body>{NATIVE_UX_EMPTY['native-wifi']}</Body>
        <Muted>{view.status || WIFI_BANNER}</Muted>
        <Muted>{`wifi direct: ${String(Boolean(view.nativeUx?.wifi?.wifi_direct))} · hotspot: ${String(Boolean(view.nativeUx?.wifi?.hotspot))} · local radio: ${String(Boolean(view.nativeUx?.wifi?.local_radio))}`}</Muted>
        <PrimaryButton label="Refuse Wi-Fi Direct" onPress={() => run(() => shell.refuseWifi())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  return null;
}
