import {StatusBar} from 'expo-status-bar';
import {useMemo, useState} from 'react';
import {Platform, SafeAreaView, StyleSheet} from 'react-native';
import {resolveApiBase} from '../shared/api-base.mjs';
import {createLocalSession, memoryStorage} from '../shared/session.mjs';
import {APP_NOTICE, theme} from '../shared/theme.mjs';
import {
  Body,
  Card,
  ErrorText,
  Field,
  Heading,
  Muted,
  NativeUxBanners,
  Notice,
  PhaseBanner,
  PrimaryButton,
  Screen
} from '../shared/NativeChrome.js';
import {WebsiteSurfaceScreens} from '../shared/WebsiteSurfaceScreens.js';
import {NativeUxScreens} from '../shared/NativeUxScreens.js';
import {createOffertoryApi} from './src/client.mjs';
import {createOffertoryShell} from './src/shell.mjs';

export default function App() {
  const session = useMemo(() => createLocalSession({appId: 'offertory', storage: memoryStorage()}), []);
  const client = useMemo(() => createOffertoryApi({
    baseUrl: resolveApiBase({
      env: typeof process !== 'undefined' ? process.env : {},
      platform: Platform.OS
    }),
    getSubject: () => session.getSession()?.subject
  }), [session]);
  const shell = useMemo(() => createOffertoryShell({client, session}), [client, session]);
  const [view, setView] = useState(() => shell.getView());

  async function run(action) {
    setView({...shell.getView(), phase: 'loading', error: null});
    try {
      setView({...await action()});
    } catch (error) {
      setView({...shell.getView(), phase: 'error', error: error.message});
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Screen
        largeText={Boolean(view.nativeUx?.accessibility?.large_text)}
        highContrast={Boolean(view.nativeUx?.accessibility?.high_contrast)}
        reduceMotion={Boolean(view.nativeUx?.accessibility?.reduce_motion)}
      >
        <Muted>Catholic only · Concept 01 native app</Muted>
        <Heading>Offertory</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <NativeUxBanners nativeUx={view.nativeUx} />
        <PhaseBanner phase={view.phase} emptyLabel={view.emptyLabel} />
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Local sign-in stub. This does not call website identity.</Body>
            <Field
              label="Display name"
              value={view.displayName}
              onChangeText={(value) => setView({...shell.setDisplayName(value)})}
            />
            <PrimaryButton label="Start local session" onPress={() => setView({...shell.signIn()})} disabled={view.phase === 'loading'} />
          </>
        ) : null}

        {view.route === 'directory' ? (
          <>
            <Body>Signed in as {view.session?.display_name}.</Body>
            <Field label="Parish or city" value={view.query} onChangeText={(value) => setView({...shell.setQuery(value)})} />
            <Field label="Country" value={view.country} onChangeText={(value) => setView({...shell.setCountry(value)})} placeholder="US" />
            <PrimaryButton label="Search directory" onPress={() => run(() => shell.searchParishes())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Saved parishes" onPress={() => run(() => shell.openSaved())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Annual budget" onPress={() => run(() => shell.openBudget())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Recurring plans" onPress={() => run(() => shell.openPlans())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Named intents" onPress={() => run(() => shell.openIntents())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Giving history" onPress={() => run(() => shell.openHistory())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Donor support" onPress={() => run(() => shell.openSupport())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Pastoral intake" onPress={() => run(() => shell.openPastoralList())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Parish resources" onPress={() => run(() => shell.openResources())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Privacy preferences" onPress={() => run(() => shell.openPreferences())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Memorial contributions" onPress={() => run(() => shell.openMemorials())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Travel parishes" onPress={() => run(() => shell.openTravel())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse merchandise checkout" onPress={() => run(() => shell.refuseMerchandise())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse Jewish Offertory service" onPress={() => run(() => shell.refuseJewishService())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse website cart" onPress={() => run(() => shell.refuseWebsiteCart())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse website checkout" onPress={() => run(() => shell.refuseWebsiteCheckout())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse website return review" onPress={() => run(() => shell.refuseWebsiteReturnReview())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="FamilyTies media overlay" onPress={() => run(() => shell.openFamilyMedia())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Artisan independent selling" onPress={() => run(() => shell.openArtisanSelling())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Catholic cart and stock" onPress={() => run(() => shell.openCartControls())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Website order care" onPress={() => run(() => shell.openWebsiteOrders())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Catholic technology offerings" onPress={() => run(() => shell.openTechnologyOfferings())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Artisan recognitions" onPress={() => run(() => shell.openArtisanRecognition())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Artisan portfolio" onPress={() => run(() => shell.openArtisanPortfolio())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Website privacy and ops health" onPress={() => run(() => shell.openPrivacyHealth())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Leftover website APIs after 0176" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="English accessibility overlay" onPress={() => run(() => shell.openNativeAccessibility())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Offline banner" onPress={() => run(() => shell.openNativeOffline())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="English copy overlay" onPress={() => run(() => shell.openNativeEnglish())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Dual-entry reminder" onPress={() => run(() => shell.openDualEntryReminder())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse bilingual Hebrew/Yiddish grant" onPress={() => run(() => shell.refuseBilingualGrant())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse live WCAG certification" onPress={() => run(() => shell.refuseLiveWcag())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Catholic-only overlay" onPress={() => run(() => shell.openCatholicOnly())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Local session stub" onPress={() => run(() => shell.openLocalSession())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse Hebrew/Jewish root" onPress={() => run(() => shell.refuseJewishRoot())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse website identity" onPress={() => run(() => shell.refuseWebsiteIdentity())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Privacy preference overlay" onPress={() => run(() => shell.openPrivacyPreference())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Session stub timeout" onPress={() => run(() => shell.openSessionTimeout())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Catholic-only catalog" onPress={() => run(() => shell.openCatholicCatalog())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse public privacy listing" onPress={() => run(() => shell.refusePublicPrivacy())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse website identity refresh" onPress={() => run(() => shell.refuseIdentityRefresh())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse mixed catalog" onPress={() => run(() => shell.refuseMixedCatalog())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Queued notice overlay" onPress={() => run(() => shell.openQueuedNotice())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Keyboard focus overlay" onPress={() => run(() => shell.openKeyboardFocus())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse live push" onPress={() => run(() => shell.refuseLivePush())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse live keyboard capture" onPress={() => run(() => shell.refuseLiveKeyboardCapture())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Capture consent overlay" onPress={() => run(() => shell.openCaptureConsent())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Photo bytes overlay" onPress={() => run(() => shell.openPhotoBytes())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Vault bytes overlay" onPress={() => run(() => shell.openVaultBytes())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse live capture" onPress={() => run(() => shell.refuseLiveCapture())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse photo bytes" onPress={() => run(() => shell.refusePhotoBytes())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse vault bytes" onPress={() => run(() => shell.refuseVaultBytes())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Location overlay" onPress={() => run(() => shell.openLocation())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Contacts overlay" onPress={() => run(() => shell.openContacts())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Clipboard overlay" onPress={() => run(() => shell.openClipboard())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse live location" onPress={() => run(() => shell.refuseLiveLocation())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse contacts" onPress={() => run(() => shell.refuseContacts())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse clipboard" onPress={() => run(() => shell.refuseClipboard())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Biometric overlay" onPress={() => run(() => shell.openBiometric())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Advertising ID overlay" onPress={() => run(() => shell.openAdvertisingId())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Background fetch overlay" onPress={() => run(() => shell.openBackgroundFetch())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse biometric" onPress={() => run(() => shell.refuseBiometric())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse advertising ID" onPress={() => run(() => shell.refuseAdvertisingId())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse background fetch" onPress={() => run(() => shell.refuseBackgroundFetch())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Calendar overlay" onPress={() => run(() => shell.openCalendar())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="SMS overlay" onPress={() => run(() => shell.openSms())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Sensors overlay" onPress={() => run(() => shell.openSensors())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse calendar" onPress={() => run(() => shell.refuseCalendar())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse SMS" onPress={() => run(() => shell.refuseSms())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse sensors" onPress={() => run(() => shell.refuseSensors())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="NFC overlay" onPress={() => run(() => shell.openNfc())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Bluetooth overlay" onPress={() => run(() => shell.openBluetooth())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Nearby devices overlay" onPress={() => run(() => shell.openNearby())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse NFC" onPress={() => run(() => shell.refuseNfc())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse Bluetooth" onPress={() => run(() => shell.refuseBluetooth())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse nearby devices" onPress={() => run(() => shell.refuseNearby())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Screen capture overlay" onPress={() => run(() => shell.openScreenCapture())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="USB overlay" onPress={() => run(() => shell.openUsb())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Wi-Fi Direct overlay" onPress={() => run(() => shell.openWifi())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse screen capture" onPress={() => run(() => shell.refuseScreenCapture())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse USB" onPress={() => run(() => shell.refuseUsb())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse Wi-Fi Direct" onPress={() => run(() => shell.refuseWifi())} disabled={view.phase === 'loading'} />
            {view.canOpenLastConfirmation ? (
              <Card
                title="Last confirmation"
                meta={`${view.confirmation.donor_reference}${view.confirmation.amount_cents == null ? '' : ` · ${(Number(view.confirmation.amount_cents) / 100).toFixed(2)} ${view.confirmation.currency_code || 'USD'}`} · charged: false · email: false`}
                onPress={() => run(() => shell.openConfirmation(view.confirmation.donor_reference))}
                accessibilityHint="Open last in-app confirmation"
              />
            ) : null}
            <Muted>{view.status}</Muted>
            {view.parishes.map((parish) => (
              <Card
                key={parish.parish_id}
                title={parish.display_name}
                meta={[
                  [parish.city, parish.region, parish.country_code].filter(Boolean).join(', '),
                  parish.directory_status,
                  parish.giving_eligible ? 'Giving eligible' : 'Not giving-eligible',
                  parish.provider_supported === false ? 'Provider unsupported' : null,
                  parish.source_label ? `Source: ${parish.source_label}` : null
                ].filter(Boolean).join(' · ')}
                onPress={() => run(() => shell.openParishWithCampaigns(parish.public_slug))}
                accessibilityHint="Open parish"
              />
            ))}
            <PrimaryButton label="Sign out" onPress={() => setView({...shell.signOut()})} />
          </>
        ) : null}

        {view.route === 'parish' || view.route === 'give' ? (
          <>
            <Body>{view.selectedParish?.display_name}</Body>
            <Muted>{view.status}</Muted>
            <PrimaryButton label="Mass and confession times" onPress={() => run(() => shell.openSchedule())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Announcements" onPress={() => run(() => shell.openPosts())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Campaigns" onPress={() => run(() => shell.openCampaigns())} disabled={view.phase === 'loading'} />
            {view.campaigns.map((campaign) => (
              <Card
                key={campaign.campaign_id}
                title={campaign.title}
                meta={`Goal ${(campaign.goal_cents / 100).toFixed(2)} · pledged intents ${(campaign.pledged_cents / 100).toFixed(2)}${campaign.intent_count == null ? '' : ` · ${campaign.intent_count} intents`}${campaign.percent_pledged == null ? '' : ` · ${campaign.percent_pledged}%`} · received 0.00 · ${campaign.accepting_gifts === false ? 'Closed' : 'Open'}`}
                onPress={() => run(() => shell.openCampaign(campaign.campaign_id))}
                accessibilityHint="Open uncharged campaign"
              />
            ))}
            {(view.schedule?.items || []).map((item) => (
              <Card
                key={item.service_time_id}
                title={item.kind}
                meta={`Weekday ${item.weekday} · minute ${item.start_minute}${item.duration_minutes == null ? '' : ` · ${item.duration_minutes} min`} · ${item.language_code}${item.location_note ? ` · ${item.location_note}` : ''} · stale or unknown`}
                onPress={() => run(() => shell.openService(item.service_time_id))}
                accessibilityHint="Open Mass or confession time"
              />
            ))}
            {view.posts.map((post) => (
              <Card
                key={post.post_id}
                title={post.title}
                meta={`${post.body}${post.event_date ? ` · ${post.event_date}` : ''}${post.start_minute == null ? '' : ` · minute ${post.start_minute}`}${post.canceled ? ' · Canceled' : ''}${post.subscribed ? ' · in-app subscribed' : ''}`}
                onPress={() => run(() => shell.openPost(post.post_id))}
                accessibilityHint="Open published announcement"
              />
            ))}
            <PrimaryButton label="Save as home parish" onPress={() => run(() => shell.saveCurrentParish())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Save as travel parish" onPress={() => run(() => shell.saveTravelParish())} disabled={view.phase === 'loading'} />
            {view.route === 'give' ? (
              <>
                {view.funds.map((fund) => (
                  <Card
                    key={fund.fund_id}
                    title={fund.display_name}
                    meta={`${fund.public_code} · ${fund.allocatable === false ? 'Closed' : 'Open'} · ${view.selectedFundId === fund.fund_id ? 'Selected' : 'Tap to select'}`}
                    onPress={() => setView({...shell.selectFund(fund.fund_id)})}
                    accessibilityHint="Select uncharged fund"
                  />
                ))}
                {view.selectedFundId ? (
                  <PrimaryButton
                    label="Open selected fund"
                    onPress={() => run(() => shell.openFund(view.selectedFundId))}
                    disabled={view.phase === 'loading'}
                  />
                ) : null}
                <Field
                  label="Amount in US dollars"
                  value={view.amountText}
                  onChangeText={(value) => setView({...shell.setAmountText(value)})}
                  keyboardType="decimal-pad"
                  accessibilityHint="Uncharged intent only"
                />
                {view.quote ? (
                  <Muted>{`Quote ${((view.quote.gross_cents || 0) / 100).toFixed(2)} gross · fee ${((view.quote.fee_cents || 0) / 100).toFixed(2)} · policy ${view.quote.policy_version}`}</Muted>
                ) : null}
                <PrimaryButton label="Quote uncharged gift" onPress={() => run(() => shell.quoteGive())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Record uncharged give-intent" onPress={() => run(() => shell.submitGiveIntent())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Record named uncharged intent" onPress={() => run(() => shell.submitNamedIntent())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Record uncharged memorial contribution" onPress={() => run(() => shell.submitMemorial())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Record uncharged monthly plan" onPress={() => run(() => shell.createRecurringPlan())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Record uncharged weekly plan" onPress={() => run(() => shell.createWeeklyPlan())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Record uncharged daily plan" onPress={() => run(() => shell.createDailyPlan())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Refuse unsupported payment method" onPress={() => run(() => shell.refuseUnsupportedPayment())} disabled={view.phase === 'loading'} />
              </>
            ) : null}
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'fund' ? (
          <>
            <Body>Uncharged fund. Nothing was charged.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedFund ? (
              <Card
                title={view.selectedFund.display_name}
                meta={`${view.selectedFund.public_code} · ${view.selectedFund.allocatable === false ? 'Closed' : 'Open'} · charged: false · payments: false`}
              />
            ) : null}
            {view.selectedFund?.fund_id ? (
              <PrimaryButton
                label="Reload fund"
                onPress={() => run(() => shell.openFund(view.selectedFund.fund_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Back to give" onPress={() => run(() => shell.openParishWithCampaigns(view.selectedParish?.public_slug))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'schedule' ? (
          <>
            <Body>Mass and confession</Body>
            <Muted>{view.status}</Muted>
            {(view.schedule?.items || []).map((item) => (
              <Card
                key={item.service_time_id}
                title={item.kind}
                meta={`Weekday ${item.weekday} · minute ${item.start_minute}${item.duration_minutes == null ? '' : ` · ${item.duration_minutes} min`} · ${item.language_code}${item.location_note ? ` · ${item.location_note}` : ''} · stale or unknown`}
                onPress={() => run(() => shell.openService(item.service_time_id))}
                accessibilityHint="Open Mass or confession time"
              />
            ))}
            <PrimaryButton label="Back" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'service' ? (
          <>
            <Body>Mass or confession time. Not parish-confirmed.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedService?.kind || 'Service'}
              meta={`Weekday ${view.selectedService?.weekday ?? ''} · minute ${view.selectedService?.start_minute ?? ''}${view.selectedService?.duration_minutes == null ? '' : ` · ${view.selectedService.duration_minutes} min`} · ${view.selectedService?.language_code || ''}${view.selectedService?.location_note ? ` · ${view.selectedService.location_note}` : ''} · confirmed: false · stale or unknown`}
            />
            {view.selectedService?.service_time_id ? (
              <PrimaryButton
                label="Reload service time"
                onPress={() => run(() => shell.openService(view.selectedService.service_time_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All times" onPress={() => run(() => shell.openSchedule())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'posts' ? (
          <>
            <Body>Announcements</Body>
            <Muted>{view.status}</Muted>
            <Field
              label="Show events from date"
              value={view.postsFrom}
              onChangeText={(value) => setView({...shell.setPostsFrom(value)})}
              placeholder="YYYY-MM-DD"
            />
            <PrimaryButton label="Apply date filter" onPress={() => run(() => shell.openPosts())} disabled={view.phase === 'loading'} />
            {view.posts.map((post) => (
              <Card
                key={post.post_id}
                title={post.title}
                meta={`${post.body}${post.event_date ? ` · ${post.event_date}` : ''}${post.start_minute == null ? '' : ` · minute ${post.start_minute}`}${post.canceled ? ' · Canceled' : ''}${post.subscribed ? ' · in-app subscribed' : ''}`}
                onPress={() => run(() => shell.openPost(post.post_id))}
                accessibilityHint="Open published announcement"
              />
            ))}
            <PrimaryButton label="Back" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'campaigns' ? (
          <>
            <Body>Campaigns</Body>
            <Muted>{view.status}</Muted>
            {view.campaigns.map((campaign) => (
              <Card
                key={campaign.campaign_id}
                title={campaign.title}
                meta={`Goal ${(campaign.goal_cents / 100).toFixed(2)} · pledged intents ${(campaign.pledged_cents / 100).toFixed(2)}${campaign.intent_count == null ? '' : ` · ${campaign.intent_count} intents`}${campaign.percent_pledged == null ? '' : ` · ${campaign.percent_pledged}%`} · received 0.00 · ${campaign.accepting_gifts === false ? 'Closed' : 'Open'}`}
                onPress={() => run(() => shell.openCampaign(campaign.campaign_id))}
                accessibilityHint="Open uncharged campaign"
              />
            ))}
            <PrimaryButton label="Back" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'post' ? (
          <>
            <Body>Published announcement. No live email.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedPost?.title || 'Announcement'}
              meta={`${view.selectedPost?.post_type || ''} · ${view.selectedPost?.body || ''}${view.selectedPost?.event_date ? ` · ${view.selectedPost.event_date}` : ''}${view.selectedPost?.start_minute == null ? '' : ` · minute ${view.selectedPost.start_minute}`} · ${view.selectedPost?.canceled ? 'Canceled' : 'Scheduled'}${view.selectedPost?.subscribed ? ' · in-app subscribed' : ''} · email: false`}
            />
            {view.selectedPost?.post_id ? (
              <PrimaryButton
                label="Reload announcement"
                onPress={() => run(() => shell.openPost(view.selectedPost.post_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPost?.post_id && !view.selectedPost?.subscribed ? (
              <PrimaryButton
                label="Subscribe in-app"
                onPress={() => run(() => shell.subscribePost(view.selectedPost.post_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPost?.post_id && view.selectedPost?.subscribed ? (
              <PrimaryButton
                label="Unsubscribe in-app"
                onPress={() => run(() => shell.unsubscribePost(view.selectedPost.post_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPost?.post_id && view.selectedPost?.post_type === 'EVENT' && !view.selectedPost?.canceled ? (
              <PrimaryButton
                label="Label event canceled"
                onPress={() => run(() => shell.cancelCalendarEvent(view.selectedPost.post_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All announcements" onPress={() => run(() => shell.openPosts())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'campaign' ? (
          <>
            <Body>Campaign. Progress is pledged intents, not payments.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedCampaign?.title || 'Campaign'}
              meta={`Goal ${(Number(view.selectedCampaign?.goal_cents || 0) / 100).toFixed(2)} · pledged ${(Number(view.selectedCampaign?.pledged_cents || 0) / 100).toFixed(2)}${view.selectedCampaign?.intent_count == null ? '' : ` · ${view.selectedCampaign.intent_count} intents`}${view.selectedCampaign?.percent_pledged == null ? '' : ` · ${view.selectedCampaign.percent_pledged}%`} · received 0.00 · ${view.selectedCampaign?.accepting_gifts === false ? 'Closed' : 'Open'} · charged: false`}
            />
            {view.selectedCampaign?.campaign_id ? (
              <PrimaryButton
                label="Reload campaign"
                onPress={() => run(() => shell.openCampaign(view.selectedCampaign.campaign_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedCampaign?.fund_id && view.selectedCampaign?.accepting_gifts !== false ? (
              <PrimaryButton
                label="Record uncharged campaign pledge"
                onPress={() => run(() => shell.submitCampaignGift())}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All campaigns" onPress={() => run(() => shell.openCampaigns())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'saved' ? (
          <>
            <Body>Saved parishes</Body>
            <Muted>{view.status}</Muted>
            {view.homeParish?.parish_name ? (
              <Card
                title={`Home: ${view.homeParish.parish_name}`}
                meta="Private preference. Not canonical registration."
                onPress={() => run(() => shell.openHomeParish())}
                accessibilityHint="Open home parish preference"
              />
            ) : null}
            {view.savedParishes.map((parish) => (
              <Card
                key={parish.parish_id}
                title={parish.display_name}
                meta={parish.is_home ? 'Saved · home' : 'Saved'}
                onPress={() => run(() => shell.openSavedParish(parish.parish_id))}
                accessibilityHint="Open saved parish preference"
              />
            ))}
            <PrimaryButton label="Clear home parish" onPress={() => run(() => shell.clearHomeParish())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'saved-parish' ? (
          <>
            <Body>Saved parish preference. Not canonical registration.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedSavedParish ? (
              <Card
                title={view.selectedSavedParish.display_name}
                meta={view.selectedSavedParish.is_home ? 'Saved · home' : 'Saved'}
              />
            ) : null}
            {view.selectedSavedParish?.public_slug ? (
              <PrimaryButton
                label="Open parish record"
                onPress={() => run(() => shell.openParishWithCampaigns(view.selectedSavedParish.public_slug))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedSavedParish?.parish_id ? (
              <>
                <PrimaryButton
                  label="Reload saved parish"
                  onPress={() => run(() => shell.openSavedParish(view.selectedSavedParish.parish_id))}
                  disabled={view.phase === 'loading'}
                />
                <PrimaryButton
                  label="Remove this parish"
                  onPress={() => run(() => shell.removeSavedParish(view.selectedSavedParish.parish_id))}
                  disabled={view.phase === 'loading'}
                />
              </>
            ) : null}
            <PrimaryButton label="All saved parishes" onPress={() => run(() => shell.openSaved())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'home-parish' ? (
          <>
            <Body>Home parish is a private preference. It is not canonical registration.</Body>
            <Muted>{view.status}</Muted>
            {view.homeParish?.home_parish_id ? (
              <Card
                title={view.homeParish.parish_name}
                meta={`${view.homeParish.privacy_visibility || 'PRIVATE'} · canonical: false`}
              />
            ) : null}
            <PrimaryButton
              label="Reload home parish"
              onPress={() => run(() => shell.openHomeParish())}
              disabled={view.phase === 'loading'}
            />
            {view.homeParish?.parish_slug ? (
              <PrimaryButton
                label="Open parish record"
                onPress={() => run(() => shell.openParishWithCampaigns(view.homeParish.parish_slug))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All saved parishes" onPress={() => run(() => shell.openSaved())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'budget' ? (
          <>
            <Body>Annual giving budget</Body>
            <Muted>{view.status}</Muted>
            <Field
              label="Budget year"
              value={view.budgetYearText}
              onChangeText={(value) => setView({...shell.setBudgetYearText(value)})}
              keyboardType="number-pad"
              accessibilityHint="Uncharged budget year only"
            />
            <PrimaryButton label="Open budget year" onPress={() => run(() => shell.openBudgetYear())} disabled={view.phase === 'loading'} />
            <Field
              label="Budget in US dollars"
              value={view.budgetText}
              onChangeText={(value) => setView({...shell.setBudgetText(value)})}
              keyboardType="decimal-pad"
            />
            <PrimaryButton label="Save uncharged budget" onPress={() => run(() => shell.saveBudget())} />
            <Field
              label="Daily set-aside in US dollars"
              value={view.setAsideText}
              onChangeText={(value) => setView({...shell.setSetAsideText(value)})}
              keyboardType="decimal-pad"
            />
            <PrimaryButton label="Save daily set-aside" onPress={() => run(() => shell.saveDailySetAside())} />
            <PrimaryButton label="Give from daily set-aside" onPress={() => run(() => shell.giveFromDailySetAside())} disabled={view.phase === 'loading'} />
            {view.budget?.budget_id || Number(view.budget?.daily_set_aside_cents || 0) > 0 ? (
              <Card
                title={`Daily set-aside ${((view.budget?.daily_set_aside_cents || 0) / 100).toFixed(2)} USD`}
                meta={`Money held: false · charged: false`}
                onPress={view.budget?.budget_id ? () => run(() => shell.openBudgetRecord(view.budget.budget_id)) : undefined}
                accessibilityHint="Open uncharged budget record"
              />
            ) : null}
            {view.budget?.budget_id ? (
              <Card
                title={`${(view.budget.annual_budget_cents / 100).toFixed(2)} USD`}
                meta={`Planned intents ${((view.budget.planned_total_cents || 0) / 100).toFixed(2)} · remaining ${((view.budget.remaining_cents || 0) / 100).toFixed(2)} · settled 0.00 · charged: false`}
                onPress={() => run(() => shell.openBudgetRecord(view.budget.budget_id))}
                accessibilityHint="Open uncharged budget record"
              />
            ) : null}
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'budget-record' ? (
          <>
            <Body>Uncharged budget. Recorded intents only. Nothing was charged.</Body>
            <Muted>{view.status}</Muted>
            {view.budget?.budget_id ? (
              <Card
                title={`${(view.budget.annual_budget_cents / 100).toFixed(2)} USD`}
                meta={`Year ${view.budget.budget_year} · remaining ${((view.budget.remaining_cents || 0) / 100).toFixed(2)} · settled 0.00 · charged: false`}
              />
            ) : null}
            {view.budget?.budget_id ? (
              <PrimaryButton
                label="Reload budget"
                onPress={() => run(() => shell.openBudgetRecord(view.budget.budget_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Annual budget" onPress={() => run(() => shell.openBudget())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'plans' ? (
          <>
            <Body>Uncharged recurring plans</Body>
            <Muted>{view.status}</Muted>
            {view.plans.map((plan) => (
              <Card
                key={plan.plan_id}
                title={`${plan.cadence} · ${(plan.amount_cents / 100).toFixed(2)}`}
                meta={`${plan.status}${plan.next_due_date ? ` · due ${plan.next_due_date}` : ''}${plan.month_day == null ? '' : ` · day ${plan.month_day}`}${plan.weekday == null ? '' : ` · weekday ${plan.weekday}`} · last payment: ${plan.last_payment_status || 'none'} · extra charged: false · scheduled charge: ${String(Boolean(plan.scheduled_charge_enabled))}`}
                onPress={() => run(() => shell.openPlan(plan.plan_id))}
                accessibilityHint="Open uncharged plan"
              />
            ))}
            {view.plans.some((plan) => plan.status === 'ACTIVE') ? (
              <PrimaryButton
                label="Change first active plan amount"
                onPress={() => run(() => shell.changeFirstPlanAmount())}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.plans.some((plan) => plan.status === 'ACTIVE' || plan.status === 'PAUSED') ? (
              <PrimaryButton
                label="Cancel first open plan"
                onPress={() => {
                  const plan = view.plans.find((item) => item.status === 'ACTIVE' || item.status === 'PAUSED');
                  return run(() => shell.cancelPlan(plan.plan_id, plan.version));
                }}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'plan' ? (
          <>
            <Body>Uncharged recurring plan</Body>
            <Muted>{view.status}</Muted>
            {view.selectedPlan ? (
              <Card
                title={`${view.selectedPlan.cadence} · ${(view.selectedPlan.amount_cents / 100).toFixed(2)}`}
                meta={`${view.selectedPlan.status}${view.selectedPlan.next_due_date ? ` · due ${view.selectedPlan.next_due_date}` : ''}${view.selectedPlan.month_day == null ? '' : ` · day ${view.selectedPlan.month_day}`}${view.selectedPlan.weekday == null ? '' : ` · weekday ${view.selectedPlan.weekday}`} · timezone ${view.selectedPlan.timezone || 'America/New_York'} · last payment: ${view.selectedPlan.last_payment_status || 'none'} · extra charged: false · scheduled charge: ${String(Boolean(view.selectedPlan.scheduled_charge_enabled))} · charged: false`}
              />
            ) : null}
            {view.selectedPlan?.plan_id ? (
              <PrimaryButton
                label="Record failed payment"
                onPress={() => run(() => shell.recordFailedPayment(view.selectedPlan.plan_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPlan?.status === 'ACTIVE' ? (
              <PrimaryButton
                label="Pause plan"
                onPress={() => run(() => shell.pausePlan(view.selectedPlan.plan_id, view.selectedPlan.version))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPlan?.status === 'PAUSED' ? (
              <PrimaryButton
                label="Resume plan"
                onPress={() => run(() => shell.resumePlan(view.selectedPlan.plan_id, view.selectedPlan.version))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPlan?.status === 'ACTIVE' ? (
              <>
                <Field
                  label="Amount in US dollars"
                  value={view.amountText}
                  onChangeText={(value) => setView({...shell.setAmountText(value)})}
                  keyboardType="decimal-pad"
                  accessibilityHint="Uncharged plan amount only"
                />
                <PrimaryButton
                  label="Change plan amount"
                  onPress={() => run(() => shell.changeFirstPlanAmount())}
                  disabled={view.phase === 'loading'}
                />
              </>
            ) : null}
            {view.selectedPlan?.status === 'ACTIVE' && view.selectedPlan?.cadence !== 'WEEKLY' ? (
              <PrimaryButton
                label="Change plan schedule"
                onPress={() => run(() => shell.changePlanSchedule(view.selectedPlan.plan_id, view.selectedPlan.version, 15))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPlan?.status === 'ACTIVE' && view.selectedPlan?.cadence === 'WEEKLY' ? (
              <PrimaryButton
                label="Change plan weekday"
                onPress={() => run(() => shell.changePlanWeekday(view.selectedPlan.plan_id, view.selectedPlan.version, 3))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPlan && (view.selectedPlan.status === 'ACTIVE' || view.selectedPlan.status === 'PAUSED') ? (
              <PrimaryButton
                label="Cancel plan"
                onPress={() => run(() => shell.cancelPlan(view.selectedPlan.plan_id, view.selectedPlan.version))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedPlan?.plan_id ? (
              <PrimaryButton
                label="Reload plan"
                onPress={() => run(() => shell.reloadPlan(view.selectedPlan.plan_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All plans" onPress={() => run(() => shell.openPlans())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'intent' ? (
          <>
            <Body>Named uncharged intent. Nothing was charged.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedIntent ? (
              <Card
                title={view.selectedIntent.donor_reference}
                meta={`${view.selectedIntent.visibility} · ${(Number(view.selectedIntent.amount_cents || 0) / 100).toFixed(2)} ${view.selectedIntent.currency_code || 'USD'} · ${view.selectedIntent.display_status || view.selectedIntent.status || 'PENDING'} · charged: false`}
              />
            ) : null}
            {view.selectedIntent?.intent_id ? (
              <PrimaryButton
                label="Reload named intent"
                onPress={() => run(() => shell.openIntent(view.selectedIntent.intent_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedIntent?.intent_id ? (
              <PrimaryButton
                label="Label gift failed"
                onPress={() => run(() => shell.markHistoryFailed(view.selectedIntent.intent_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedIntent?.intent_id ? (
              <PrimaryButton
                label="Label gift refunded"
                onPress={() => run(() => shell.markHistoryRefunded(view.selectedIntent.intent_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All named intents" onPress={() => run(() => shell.openIntents())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'intents' || view.route === 'history' ? (
          <>
            <Body>{view.route === 'history' ? 'Giving history' : 'Named uncharged intents'}</Body>
            <Muted>{view.status}</Muted>
            {view.route === 'history' && view.confirmation?.donor_reference ? (
              <Card
                title={view.confirmation.donor_reference}
                meta={`Confirmation · ${(Number(view.confirmation.amount_cents || 0) / 100).toFixed(2)} ${view.confirmation.currency_code || 'USD'} · charged: false · email: false`}
                onPress={() => run(() => shell.openConfirmation(view.confirmation.donor_reference))}
                accessibilityHint="Open in-app confirmation"
              />
            ) : null}
            {(view.intents || []).map((item) => (
              <Card
                key={item.intent_id}
                title={item.donor_reference}
                meta={`${item.visibility} · ${(item.amount_cents / 100).toFixed(2)} · ${item.display_status || item.status || 'PENDING'} · charged: ${String(Boolean(item.charged))}`}
                onPress={() => run(() => view.route === 'intents' ? shell.openIntent(item.intent_id) : shell.openHistoryItem(item))}
                accessibilityHint={view.route === 'intents' ? 'Open named uncharged intent' : 'Open recorded intent'}
              />
            ))}
            {view.confirmation?.donor_reference || (view.intents || []).length ? (
              <PrimaryButton label="Annual statement" onPress={() => run(() => shell.openStatement())} disabled={view.phase === 'loading'} />
            ) : null}
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'statement' ? (
          <>
            <Body>Annual statement. Recorded intents only. Not a payment receipt.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.statement?.donor_reference || 'No statement'}
              meta={`Year ${view.statement?.statement_year || 2026} · ${view.statement?.intent_count || 0} intents · ${(Number(view.statement?.recorded_amount_cents || 0) / 100).toFixed(2)} USD · receipt: false · tax: false`}
            />
            {(view.statement?.items || []).map((item) => (
              <Card
                key={item.intent_id}
                title={`${item.kind} · ${(item.amount_cents / 100).toFixed(2)} ${item.currency_code || 'USD'}`}
                meta={`${item.status} · charged: ${String(Boolean(item.charged))} · ${item.cadence || 'ONCE'}`}
                onPress={() => run(() => shell.openHistoryItem(item))}
                accessibilityHint="Open this recorded intent"
              />
            ))}
            {view.statement?.donor_reference ? (
              <PrimaryButton
                label="Reload statement"
                onPress={() => run(() => shell.openStatement(view.statement.donor_reference))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.statement?.donor_reference ? (
              <PrimaryButton
                label="Download private statement"
                onPress={() => run(() => shell.downloadStatement(view.statement.donor_reference))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Giving history" onPress={() => run(() => shell.openHistory())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'confirmation' ? (
          <>
            <Body>Give-intent recorded. Hosted checkout stays pending. This is not a payment receipt and not tax substantiation.</Body>
            <Card
              title={view.confirmation?.donor_reference || 'No reference'}
              meta={[
                `Amount: ${(Number(view.confirmation?.amount_cents || 0) / 100).toFixed(2)} ${view.confirmation?.currency_code || 'USD'}`,
                view.confirmationFundName ? `Fund: ${view.confirmationFundName}` : null,
                view.confirmation?.parish_id ? `Parish: ${view.confirmation.parish_id}` : null,
                view.confirmation?.fund_id ? `Fund id: ${view.confirmation.fund_id}` : null,
                `Channel: ${view.confirmation?.channel || 'IN_APP'}`,
                `Hosted checkout pending: ${String(Boolean(view.confirmation?.hosted_checkout_pending))}`,
                `Fee: ${((Number(view.confirmation?.fee_cents || 0)) / 100).toFixed(2)} · covered: ${String(Boolean(view.confirmation?.fee_covered))}`,
                `Policy: ${view.confirmation?.policy_version || 'offertory-sandbox-v1'}`,
                `Parish-facing name: hidden · identifier: ${view.confirmation?.anonymous_identifier || view.confirmation?.donor_reference || 'none'}`,
                `Charged: ${String(Boolean(view.confirmation?.charged || view.confirmation?.hosted_charge))}`,
                `Email sent: ${String(Boolean(view.confirmation?.email_sent || view.confirmation?.live_email))}`,
                view.confirmation?.notice
              ].filter(Boolean).join('\n')}
            />
            <PrimaryButton label="Reload confirmation" onPress={() => run(() => shell.reloadConfirmation())} />
            <PrimaryButton label="Annual statement" onPress={() => run(() => shell.openStatement())} />
            <PrimaryButton label="Giving history" onPress={() => run(() => shell.openHistory())} />
            {view.selectedParish ? (
              <PrimaryButton label="Give again" onPress={() => setView({...shell.backToGive()})} />
            ) : null}
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'pastoral' ? (
          <>
            <Body>Confidential pastoral intake. No payment fields. Not 911.</Body>
            <Muted>{view.status}</Muted>
            {(view.pastoralKinds || []).map((kind) => (
              <Card
                key={kind}
                title={kind === 'PASTORAL' ? 'Pastoral assistance' : 'Sacramental assistance'}
                meta={kind === view.pastoralKind ? 'Selected' : 'Tap to select'}
                onPress={() => setView({...shell.setPastoralKind(kind)})}
                accessibilityHint="Select pastoral kind"
              />
            ))}
            <Field
              label="Request notes"
              value={view.pastoralNotes}
              onChangeText={(value) => setView({...shell.setPastoralNotes(value)})}
              placeholder="Minimal context. No confession content."
            />
            <PrimaryButton label="Submit pastoral request" onPress={() => run(() => shell.submitPastoral())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Submit on behalf of another person" onPress={() => run(() => shell.submitPastoralOnBehalf())} disabled={view.phase === 'loading'} />
            {(view.pastoralRequests || []).map((item) => (
              <Card
                key={item.request_id}
                title={item.category}
                meta={`${item.status} · ${item.urgency || 'ROUTINE'} · payment: false · ${item.summary}`}
                onPress={() => run(() => shell.openPastoralRequest(item.request_id))}
                accessibilityHint="Open pastoral request"
              />
            ))}
            <PrimaryButton label="Reload pastoral requests" onPress={() => run(() => shell.openPastoralList())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'pastoral-request' ? (
          <>
            <Body>Pastoral request. Human routing. No payment.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedPastoral ? (
              <Card
                title={view.selectedPastoral.category}
                meta={`${view.selectedPastoral.status} · ${view.selectedPastoral.urgency || 'ROUTINE'} · for self: ${String(view.selectedPastoral.for_self !== false)} · ${view.selectedPastoral.summary || ''} · dispatch: false · payment fields: false`}
              />
            ) : null}
            {view.selectedPastoral?.request_id ? (
              <PrimaryButton
                label="Reload pastoral request"
                onPress={() => run(() => shell.openPastoralRequest(view.selectedPastoral.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Pastoral intake" onPress={() => run(() => shell.openPastoralList())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'resources' ? (
          <>
            <Body>Informational parish notices. Not a legal or cemetery product.</Body>
            <Muted>{view.status}</Muted>
            {(view.resourceKinds || []).map((kind) => (
              <Card
                key={kind}
                title={kind}
                meta={kind === view.resourceKind ? 'Selected resource kind' : 'Tap to select'}
                onPress={() => setView({...shell.setResourceKind(kind)})}
                accessibilityHint="Select resource kind"
              />
            ))}
            {(view.resources || []).map((item) => (
              <Card
                key={item.resource_id || item.post_id}
                title={item.title}
                meta={`${item.post_type}${item.body ? ` · ${item.body}` : ''}${item.event_date ? ` · ${item.event_date}` : ''}${item.start_minute == null ? '' : ` · minute ${item.start_minute}`}${item.human_follow_up_queued ? ' · follow-up queued' : ''} · legal: false`}
                onPress={() => run(() => shell.openResource(item.resource_id || item.post_id))}
                accessibilityHint="Open informational parish notice"
              />
            ))}
            <PrimaryButton label="Reload parish resources" onPress={() => run(() => shell.openResources())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'resource' ? (
          <>
            <Body>Informational parish notice. Not a legal product.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedResource ? (
              <Card
                title={view.selectedResource.title}
                meta={`${view.selectedResource.post_type} · ${view.selectedResource.body || ''}${view.selectedResource.event_date ? ` · ${view.selectedResource.event_date}` : ''}${view.selectedResource.start_minute == null ? '' : ` · minute ${view.selectedResource.start_minute}`}${view.selectedResource.human_follow_up_queued ? ' · follow-up queued' : ''} · cemetery reservation: false · legal determination: false · human follow-up: ${String(Boolean(view.selectedResource.human_follow_up))}`}
              />
            ) : null}
            {view.selectedResource?.resource_id || view.selectedResource?.post_id ? (
              <PrimaryButton
                label="Reload parish notice"
                onPress={() => run(() => shell.openResource(view.selectedResource.resource_id || view.selectedResource.post_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedResource?.resource_id || view.selectedResource?.post_id ? (
              <PrimaryButton
                label="Queue human follow-up"
                onPress={() => run(() => shell.requestResourceFollowUp(view.selectedResource.resource_id || view.selectedResource.post_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Parish resources" onPress={() => run(() => shell.openResources())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'preferences' ? (
          <>
            <Body>Communication and privacy preferences. Visibility stays PRIVATE.</Body>
            <Muted>{view.status}</Muted>
            {view.preferences ? (
              <Card
                title={view.preferences.parish_name || 'No home parish'}
                meta={`Privacy: ${view.preferences.privacy_visibility} · channel: ${view.preferences.notification_channel || 'IN_APP'} · anonymity: ${String(view.preferences.anonymity !== false)} · canonical: false · parish admin: false · live email: false`}
              />
            ) : null}
            <PrimaryButton label="Save PRIVATE preferences" onPress={() => run(() => shell.savePreferences())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Revoke home parish preference" onPress={() => run(() => shell.revokePreferences())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse parish-admin grant" onPress={() => run(() => shell.refuseParishAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse staff fund admin" onPress={() => run(() => shell.refuseStaffFunds())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse platform-admin verification" onPress={() => run(() => shell.refusePlatformAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload privacy preferences" onPress={() => run(() => shell.openPreferences())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'memorials' ? (
          <>
            <Body>Uncharged memorial contributions. Dedication stays PRIVATE.</Body>
            <Muted>{view.status}</Muted>
            {(view.memorials || []).map((item) => (
              <Card
                key={item.memorial_id || item.intent_id}
                title={item.donor_reference || item.memorial_id}
                meta={`${item.visibility || 'NAMED'} · ${(Number(item.amount_cents || 0) / 100).toFixed(2)} · dedication: ${item.dedication_visibility || 'PRIVATE'} · charged: false`}
                onPress={() => run(() => shell.openMemorial(item.memorial_id || item.intent_id))}
                accessibilityHint="Open memorial contribution"
              />
            ))}
            <PrimaryButton label="Record uncharged memorial contribution" onPress={() => run(() => shell.submitMemorial())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload memorial contributions" onPress={() => run(() => shell.openMemorials())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'memorial' ? (
          <>
            <Body>Uncharged memorial contribution. Dedication stays PRIVATE.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedMemorial ? (
              <Card
                title={view.selectedMemorial.donor_reference || view.selectedMemorial.memorial_id}
                meta={`${view.selectedMemorial.visibility || 'NAMED'} · ${(Number(view.selectedMemorial.amount_cents || 0) / 100).toFixed(2)} · charged: false · dedication consent: ${String(Boolean(view.selectedMemorial.dedication_consent_recorded))}`}
              />
            ) : null}
            {view.selectedMemorial?.memorial_id || view.selectedMemorial?.intent_id ? (
              <PrimaryButton
                label="Reload memorial contribution"
                onPress={() => run(() => shell.openMemorial(view.selectedMemorial.memorial_id || view.selectedMemorial.intent_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All memorial contributions" onPress={() => run(() => shell.openMemorials())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'support' ? (
          <>
            <Body>In-app donor support. Human handling only. No stored card. No live email.</Body>
            <Muted>{view.status}</Muted>
            {(view.supportCategories || []).map((category) => (
              <Card
                key={category}
                title={category}
                meta={category === view.supportCategory ? 'Selected' : 'Tap to select'}
                onPress={() => setView({...shell.setSupportCategory(category)})}
                accessibilityHint="Select donor support category"
              />
            ))}
            <Field
              label="Support notes"
              value={view.supportNotes}
              onChangeText={(value) => setView({...shell.setSupportNotes(value)})}
              placeholder="Receipt, privacy, or statement question. No card data."
            />
            <PrimaryButton label="Open in-app support case" onPress={() => run(() => shell.submitSupport())} disabled={view.phase === 'loading'} />
            {(view.supportCases || []).map((item) => (
              <Card
                key={item.case_id}
                title={item.category}
                meta={`${item.state}${item.summary ? ` · ${item.summary}` : ''} · card on file: false · email: false`}
                onPress={() => run(() => shell.openSupportCase(item.case_id))}
                accessibilityHint="Open donor support case"
              />
            ))}
            <PrimaryButton label="Reload donor support" onPress={() => run(() => shell.openSupport())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'support-case' ? (
          <>
            <Body>Donor support case. Human handling only. No stored card. No live email.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedSupport ? (
              <Card
                title={view.selectedSupport.category}
                meta={`${view.selectedSupport.state}${view.selectedSupport.summary ? ` · ${view.selectedSupport.summary}` : ''} · human: true · card on file: false · charged: false`}
              />
            ) : null}
            {view.selectedSupport?.case_id ? (
              <PrimaryButton
                label="Reload donor support case"
                onPress={() => run(() => shell.openSupportCase(view.selectedSupport.case_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All donor support" onPress={() => run(() => shell.openSupport())} />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'travel' ? (
          <>
            <Body>Travel directory. Listing is not giving eligibility.</Body>
            <Muted>{view.status}</Muted>
            <Field label="Country" value={view.country} onChangeText={(value) => setView({...shell.setCountry(value)})} placeholder="US" />
            <PrimaryButton label="Search travel directory" onPress={() => run(() => shell.openTravel())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse unsupported-country gift" onPress={() => run(() => shell.refuseTravelGive())} disabled={view.phase === 'loading'} />
            {view.parishes.map((parish) => (
              <Card
                key={parish.parish_id}
                title={parish.display_name}
                meta={[
                  [parish.city, parish.region, parish.country_code].filter(Boolean).join(', '),
                  parish.giving_eligible ? 'Giving eligible' : 'Not giving-eligible',
                  parish.provider_supported === false ? 'Provider unsupported' : 'Provider supported'
                ].filter(Boolean).join(' · ')}
                onPress={() => run(() => shell.openParishWithCampaigns(parish.public_slug))}
                accessibilityHint="Open travel parish"
              />
            ))}
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        <WebsiteSurfaceScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Back to directory"
          onBack={() => setView({...shell.backToDirectory()})}
        />
        <NativeUxScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Back to directory"
          onBack={() => setView({...shell.backToDirectory()})}
        />
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper}
});
