import {Body, Muted, PrimaryButton} from './NativeChrome.js';
import {WEBSITE_SURFACE_EMPTY} from './website-surface-adapter.mjs';

export function WebsiteSurfaceScreens({view, run, shell, backLabel, onBack}) {
  if (view.route === 'family-media') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['family-media']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`bytes ${view.familyMedia?.file_bytes_stored || 0} · live storage: ${String(Boolean(view.familyMedia?.live_storage))} · live email: ${String(Boolean(view.familyMedia?.live_email))} · live push: ${String(Boolean(view.familyMedia?.live_push_sent))}`}</Muted>
        <PrimaryButton label="Refuse FamilyTies media API" onPress={() => run(() => shell.refuseFamilyMedia())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse FamilyTies occasions API" onPress={() => run(() => shell.refuseFamilyOccasions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'artisan-selling') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['artisan-selling']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`classification ${view.artisanSelling?.classification || 'INDEPENDENT'} · mixed employment: ${String(Boolean(view.artisanSelling?.employment_mixed))} · charged: ${String(Boolean(view.artisanSelling?.live_payment_executed))}`}</Muted>
        <PrimaryButton label="Refuse artisan independent selling" onPress={() => run(() => shell.refuseArtisanIndependent())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan catalog" onPress={() => run(() => shell.refuseArtisanCatalog())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'cart-controls') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['cart-controls']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`reserved ${view.cartControls?.reserved_units || 0} · merge: ${String(Boolean(view.cartControls?.merge_performed))} · hebrew goods: ${String(Boolean(view.cartControls?.hebrew_goods_invented))} · charged: ${String(Boolean(view.cartControls?.live_payment_executed))}`}</Muted>
        <PrimaryButton label="Refuse website cart controls" onPress={() => run(() => shell.refuseCartControls())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website cart reserve" onPress={() => run(() => shell.refuseCartReserve())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website cart quote" onPress={() => run(() => shell.refuseCartQuote())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website cart reconcile" onPress={() => run(() => shell.refuseCartReconcile())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  return null;
}
