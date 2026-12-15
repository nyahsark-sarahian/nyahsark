import {Body, Muted, PrimaryButton} from './NativeChrome.js';
import {ACCESSIBILITY_BANNER, ENGLISH_COPY_BANNER, NATIVE_UX_EMPTY, OFFLINE_BANNER} from './native-ux-overlay.mjs';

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
  return null;
}
