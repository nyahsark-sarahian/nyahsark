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
  Muted,
  NativeUxBanners,
  Notice,
  PhaseBanner,
  PrimaryButton,
  Screen
} from '../shared/NativeChrome.js';
import {WebsiteSurfaceScreens} from '../shared/WebsiteSurfaceScreens.js';
import {NativeUxScreens} from '../shared/NativeUxScreens.js';
import {createMyWorksApi} from './src/client.mjs';
import {createMyWorksShell} from './src/shell.mjs';
import {
  AccessRevoked,
  AccountEntry,
  HomeFeatureCard,
  HomeHero,
  HomeTabs,
  IntentionComposer,
  IntentionDetail,
  IntentionList,
  IntentionReview,
  IntentionSaved,
  IntentionVisibility,
  MyWorksBrand,
  TestimonyComposer,
  TestimonyReview,
  WelcomeEntry,
  WorkspaceChooser,
  WorkspacePreview
} from './src/MyWorksV5.js';

export default function App() {
  const session = useMemo(() => createLocalSession({appId: 'myworks', storage: memoryStorage()}), []);
  const client = useMemo(() => createMyWorksApi({
    baseUrl: resolveApiBase({
      env: typeof process !== 'undefined' ? process.env : {},
      platform: Platform.OS
    }),
    getSubject: () => session.getSession()?.subject
  }), [session]);
  const shell = useMemo(() => createMyWorksShell({session, client}), [session, client]);
  const [view, setView] = useState(() => shell.getView());

  async function run(action) {
    setView({...shell.getView(), phase: 'loading', error: null});
    try {
      setView({...await action()});
    } catch (error) {
      setView({...shell.getView(), phase: 'error', error: error.message});
    }
  }

  function openPersonalHome() {
    const next = shell.selectWorkspace('personal', null);
    if (next.route === 'home') run(() => shell.refreshHome());
    else setView(next);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Screen
        largeText={Boolean(view.nativeUx?.accessibility?.large_text)}
        highContrast={Boolean(view.nativeUx?.accessibility?.high_contrast)}
        reduceMotion={Boolean(view.nativeUx?.accessibility?.reduce_motion)}
      >
        <MyWorksBrand onPress={() => setView({...view.session ? shell.openAccount() : shell.openWelcome()})} />
        <Notice>{APP_NOTICE}</Notice>
        <NativeUxBanners nativeUx={view.nativeUx} />
        {view.phase !== 'denied' ? <PhaseBanner phase={view.phase} emptyLabel={view.emptyLabel} /> : null}
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'welcome' ? (
          <WelcomeEntry
            onContinue={() => setView({...shell.openSignIn()})}
            onBrowse={() => run(() => shell.openChurches())}
          />
        ) : null}

        {view.route === 'sign-in' ? (
          <>
            <HomeHero
              title="Welcome back"
              copy="Continue to your local MyWorks account fixture."
            />
            <Muted>No password or live credential is accepted or stored.</Muted>
            <Field
              label="Display name for local fixture"
              value={view.displayName}
              onChangeText={(value) => setView({...shell.setDisplayName(value)})}
              accessibilityHint="Used only for the temporary local session fixture"
            />
            <PrimaryButton label="Continue with local fixture" onPress={() => run(() => shell.continueLocalSession())} />
            <PrimaryButton label="Browse participating churches" onPress={() => run(() => shell.openChurches())} />
            <PrimaryButton label="Back to welcome" onPress={() => setView({...shell.openWelcome()})} />
          </>
        ) : null}

        {view.route === 'home' ? (
          <>
            <HomeHero />
            <HomeFeatureCard
              title="Request pastoral care"
              description="Find a participating parish and ask for support."
              onPress={() => setView({...shell.openRequest()})}
              accessibilityHint="Open a human-routed pastoral care request"
            />
            <HomeFeatureCard
              title="Works of Mercy"
              description="Find a practical way to serve this week."
              onPress={() => run(() => shell.openOpportunities())}
              accessibilityHint="Browse service opportunities"
            />
            <HomeFeatureCard
              title="Your intentions"
              description="A quiet, session-only place for private prayer."
              onPress={() => setView({...shell.openIntentionDrafts()})}
              accessibilityHint="Open the temporary private intention journal"
            />
            <HomeFeatureCard
              title="Share a testimony"
              description="Draft privately, choose an audience and review consent before anything can move forward."
              onPress={() => setView({...shell.openTestimonyDraft()})}
              accessibilityHint="Start a temporary consent-first testimony draft"
            />
            <Body>Signed in as {view.profile?.display_name || view.session?.display_name}.</Body>
            <Muted>{view.status}</Muted>
            {view.profile?.profile_id ? (
              <Card
                title={view.profile.display_name}
                meta={`${view.profile.faith_scope || 'CATHOLIC'} · dispatch: false`}
                onPress={() => run(() => shell.openProfile(view.profile.profile_id))}
                accessibilityHint="Open lay profile"
              />
            ) : null}
            {view.requests.map((item) => (
              <Card
                key={item.request_id}
                title={item.category}
                meta={`${item.status}${item.urgency ? ` · ${item.urgency}` : ''} · dispatch: false · ${item.summary}`}
                onPress={() => run(() => shell.openRequestDetail(item.request_id))}
                accessibilityHint="Open pastoral request"
              />
            ))}
            {(view.opportunities || []).map((item) => (
              <Card
                key={item.opportunity_id}
                title={item.title}
                meta={`${item.work_category} · ${item.summary || ''} · dispatch: false`}
                onPress={() => run(() => shell.openOpportunity(item.opportunity_id))}
                accessibilityHint="Open mercy opportunity"
              />
            ))}
            {(view.learn || []).map((item) => (
              <Card
                key={item.resource_id}
                title={item.title}
                meta={`${item.resource_kind} · ${item.summary || ''} · dispatch: false`}
                onPress={() => run(() => shell.openLearnDetail(item.resource_id))}
                accessibilityHint="Open published resource"
              />
            ))}
            {(view.events || []).map((item) => (
              <Card
                key={item.event_id}
                title={item.title}
                meta={`${item.post_type || 'EVENT'}${item.event_date ? ` · ${item.event_date}` : ''} · dispatch: false`}
                onPress={() => run(() => shell.openEvent(item.event_id))}
                accessibilityHint="Open parish activity"
              />
            ))}
            {(view.churches || []).map((church) => (
              <Card
                key={church.church_id}
                title={church.display_name}
                meta={`${church.city}, ${church.region}${church.country_code ? ` · ${church.country_code}` : ''} · ${church.source_label}`}
                onPress={() => run(() => shell.openChurch(church.public_slug))}
                accessibilityHint="Open participating church"
              />
            ))}
            {(view.testimonies || []).map((item) => (
              <Card
                key={item.testimony_id}
                title={item.title}
                meta={`${item.speaker_role} · ${(item.subject_tags || []).join(', ')}`}
                onPress={() => run(() => shell.openTestimony(item.testimony_id))}
                accessibilityHint="Open published testimony"
              />
            ))}
            <PrimaryButton label="My requests" onPress={() => run(() => shell.openMyRequests())} />
            <PrimaryButton label="Churches" onPress={() => run(() => shell.openChurches())} />
            <PrimaryButton label="Testimonies" onPress={() => run(() => shell.openTestimonies())} />
            <PrimaryButton label="Archive copies" onPress={() => run(() => shell.openArchives())} />
            <PrimaryButton label="Request priest assistance" onPress={() => setView({...shell.openRequest()})} />
            <PrimaryButton label="Prayer intentions" onPress={() => run(() => shell.openIntentions())} />
            <PrimaryButton label="Mercy opportunities" onPress={() => run(() => shell.openOpportunities())} />
            <PrimaryButton label="Reload profile" onPress={() => run(() => shell.refreshProfile())} />
            <PrimaryButton label="Learn" onPress={() => run(() => shell.openLearn())} />
            <PrimaryButton label="Interview drafts" onPress={() => run(() => shell.openInterviews())} />
            <PrimaryButton label="Parish events" onPress={() => run(() => shell.openEvents())} />
            <PrimaryButton label="Charity programs" onPress={() => run(() => shell.openDonate())} />
            <PrimaryButton label="Account and workspaces" onPress={() => setView({...shell.openAccount()})} />
            <PrimaryButton label="Account settings" onPress={() => run(() => shell.openSettings())} />
            <PrimaryButton label="Admin MyWorks" onPress={() => run(() => shell.openMyworksAdmin())} />
            <PrimaryButton label="FamilyTies media overlay" onPress={() => run(() => shell.openFamilyMedia())} />
            <PrimaryButton label="Artisan independent selling" onPress={() => run(() => shell.openArtisanSelling())} />
            <PrimaryButton label="Catholic cart and stock" onPress={() => run(() => shell.openCartControls())} />
            <PrimaryButton label="Website order care" onPress={() => run(() => shell.openWebsiteOrders())} />
            <PrimaryButton label="Catholic technology offerings" onPress={() => run(() => shell.openTechnologyOfferings())} />
            <PrimaryButton label="Artisan recognitions" onPress={() => run(() => shell.openArtisanRecognition())} />
            <PrimaryButton label="Artisan portfolio" onPress={() => run(() => shell.openArtisanPortfolio())} />
            <PrimaryButton label="Website privacy and ops health" onPress={() => run(() => shell.openPrivacyHealth())} />
            <PrimaryButton label="Leftover website APIs after 0176" onPress={() => run(() => shell.openLeftoverWebsite())} />
            <PrimaryButton label="English accessibility overlay" onPress={() => run(() => shell.openNativeAccessibility())} />
            <PrimaryButton label="Offline banner" onPress={() => run(() => shell.openNativeOffline())} />
            <PrimaryButton label="English copy overlay" onPress={() => run(() => shell.openNativeEnglish())} />
            <PrimaryButton label="Dual-entry reminder" onPress={() => run(() => shell.openDualEntryReminder())} />
            <PrimaryButton label="Refuse bilingual Hebrew/Yiddish grant" onPress={() => run(() => shell.refuseBilingualGrant())} />
            <PrimaryButton label="Refuse live WCAG certification" onPress={() => run(() => shell.refuseLiveWcag())} />
            <PrimaryButton label="Catholic-only overlay" onPress={() => run(() => shell.openCatholicOnly())} />
            <PrimaryButton label="Local session stub" onPress={() => run(() => shell.openLocalSession())} />
            <PrimaryButton label="Refuse Hebrew/Jewish root" onPress={() => run(() => shell.refuseJewishRoot())} />
            <PrimaryButton label="Refuse website identity" onPress={() => run(() => shell.refuseWebsiteIdentity())} />
            <PrimaryButton label="Privacy preference overlay" onPress={() => run(() => shell.openPrivacyPreference())} />
            <PrimaryButton label="Session stub timeout" onPress={() => run(() => shell.openSessionTimeout())} />
            <PrimaryButton label="Catholic-only catalog" onPress={() => run(() => shell.openCatholicCatalog())} />
            <PrimaryButton label="Refuse public privacy listing" onPress={() => run(() => shell.refusePublicPrivacy())} />
            <PrimaryButton label="Refuse website identity refresh" onPress={() => run(() => shell.refuseIdentityRefresh())} />
            <PrimaryButton label="Refuse mixed catalog" onPress={() => run(() => shell.refuseMixedCatalog())} />
            <PrimaryButton label="Queued notice overlay" onPress={() => run(() => shell.openQueuedNotice())} />
            <PrimaryButton label="Keyboard focus overlay" onPress={() => run(() => shell.openKeyboardFocus())} />
            <PrimaryButton label="Refuse live push" onPress={() => run(() => shell.refuseLivePush())} />
            <PrimaryButton label="Refuse live keyboard capture" onPress={() => run(() => shell.refuseLiveKeyboardCapture())} />
            <PrimaryButton label="Capture consent overlay" onPress={() => run(() => shell.openCaptureConsent())} />
            <PrimaryButton label="Photo bytes overlay" onPress={() => run(() => shell.openPhotoBytes())} />
            <PrimaryButton label="Vault bytes overlay" onPress={() => run(() => shell.openVaultBytes())} />
            <PrimaryButton label="Refuse live capture" onPress={() => run(() => shell.refuseLiveCapture())} />
            <PrimaryButton label="Refuse photo bytes" onPress={() => run(() => shell.refusePhotoBytes())} />
            <PrimaryButton label="Refuse vault bytes" onPress={() => run(() => shell.refuseVaultBytes())} />
            <PrimaryButton label="Location overlay" onPress={() => run(() => shell.openLocation())} />
            <PrimaryButton label="Contacts overlay" onPress={() => run(() => shell.openContacts())} />
            <PrimaryButton label="Clipboard overlay" onPress={() => run(() => shell.openClipboard())} />
            <PrimaryButton label="Refuse live location" onPress={() => run(() => shell.refuseLiveLocation())} />
            <PrimaryButton label="Refuse contacts" onPress={() => run(() => shell.refuseContacts())} />
            <PrimaryButton label="Refuse clipboard" onPress={() => run(() => shell.refuseClipboard())} />
            <PrimaryButton label="Biometric overlay" onPress={() => run(() => shell.openBiometric())} />
            <PrimaryButton label="Advertising ID overlay" onPress={() => run(() => shell.openAdvertisingId())} />
            <PrimaryButton label="Background fetch overlay" onPress={() => run(() => shell.openBackgroundFetch())} />
            <PrimaryButton label="Refuse biometric" onPress={() => run(() => shell.refuseBiometric())} />
            <PrimaryButton label="Refuse advertising ID" onPress={() => run(() => shell.refuseAdvertisingId())} />
            <PrimaryButton label="Refuse background fetch" onPress={() => run(() => shell.refuseBackgroundFetch())} />
            <PrimaryButton label="Calendar overlay" onPress={() => run(() => shell.openCalendar())} />
            <PrimaryButton label="SMS overlay" onPress={() => run(() => shell.openSms())} />
            <PrimaryButton label="Sensors overlay" onPress={() => run(() => shell.openSensors())} />
            <PrimaryButton label="Refuse calendar" onPress={() => run(() => shell.refuseCalendar())} />
            <PrimaryButton label="Refuse SMS" onPress={() => run(() => shell.refuseSms())} />
            <PrimaryButton label="Refuse sensors" onPress={() => run(() => shell.refuseSensors())} />
            <PrimaryButton label="NFC overlay" onPress={() => run(() => shell.openNfc())} />
            <PrimaryButton label="Bluetooth overlay" onPress={() => run(() => shell.openBluetooth())} />
            <PrimaryButton label="Nearby devices overlay" onPress={() => run(() => shell.openNearby())} />
            <PrimaryButton label="Refuse NFC" onPress={() => run(() => shell.refuseNfc())} />
            <PrimaryButton label="Refuse Bluetooth" onPress={() => run(() => shell.refuseBluetooth())} />
            <PrimaryButton label="Refuse nearby devices" onPress={() => run(() => shell.refuseNearby())} />
            <PrimaryButton label="Screen capture overlay" onPress={() => run(() => shell.openScreenCapture())} />
            <PrimaryButton label="USB overlay" onPress={() => run(() => shell.openUsb())} />
            <PrimaryButton label="Wi-Fi Direct overlay" onPress={() => run(() => shell.openWifi())} />
            <PrimaryButton label="Refuse screen capture" onPress={() => run(() => shell.refuseScreenCapture())} />
            <PrimaryButton label="Refuse USB" onPress={() => run(() => shell.refuseUsb())} />
            <PrimaryButton label="Refuse Wi-Fi Direct" onPress={() => run(() => shell.refuseWifi())} />
            <PrimaryButton label="Sign out" onPress={() => setView({...shell.signOut()})} />
            <HomeTabs
              onHome={() => run(() => shell.refreshHome())}
              onRequests={() => run(() => shell.openMyRequests())}
              onServe={() => run(() => shell.openOpportunities())}
              onLearn={() => run(() => shell.openLearn())}
            />
          </>
        ) : null}

        {view.route === 'account' ? (
          <AccountEntry
            displayName={view.session?.display_name || view.displayName}
            workspace={view.workspace}
            onProfile={() => view.profile?.profile_id
              ? run(() => shell.openProfile(view.profile.profile_id))
              : run(() => shell.refreshProfile())}
            onWorkspaces={() => setView({...shell.openWorkspaces()})}
            onDirectory={() => run(() => shell.openChurches())}
            onSignOut={() => setView({...shell.signOut()})}
            onHome={openPersonalHome}
          />
        ) : null}

        {view.route === 'workspaces' ? (
          <WorkspaceChooser
            workspaces={view.workspaces}
            onSelect={(workspaceId, tenantId) => setView({...shell.selectWorkspace(workspaceId, tenantId)})}
            onAccount={() => setView({...shell.openAccount()})}
            onHome={openPersonalHome}
          />
        ) : null}

        {view.route === 'workspace' ? (
          <WorkspacePreview
            workspace={view.workspace}
            onChooseWorkspace={() => setView({...shell.openWorkspaces()})}
            onAccount={() => setView({...shell.openAccount()})}
            onPersonalHome={openPersonalHome}
          />
        ) : null}

        {view.route === 'access-revoked' ? (
          <AccessRevoked
            reason={view.workspaceAccess.denialReason}
            message={view.workspaceAccess.message}
            onChooseWorkspace={() => setView({...shell.openWorkspaces()})}
            onHome={openPersonalHome}
          />
        ) : null}

        {view.route === 'profile' ? (
          <>
            <Body>Lay Catholic profile. Priest routing stays human. No dispatch.</Body>
            <Muted>{view.status}</Muted>
            {view.profile ? (
              <Card
                title={view.profile.display_name}
                meta={`${view.profile.faith_scope || 'CATHOLIC'} · dispatch: false`}
              />
            ) : null}
            {view.profile?.profile_id ? (
              <PrimaryButton
                label="Reload lay profile"
                onPress={() => run(() => shell.openProfile(view.profile.profile_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label={view.session ? 'Home' : 'Back to welcome'} onPress={() => view.session ? run(() => shell.refreshHome()) : setView({...shell.openWorkspaceHome()})} />
          </>
        ) : null}

        {view.route === 'churches' ? (
          <>
            <Body>Participating churches</Body>
            <Muted>{view.status}</Muted>
            <Field label="City" value={view.city} onChangeText={(value) => setView({...shell.setCity(value)})} />
            <Field label="Region" value={view.region} onChangeText={(value) => setView({...shell.setRegion(value)})} />
            <Field label="Country" value={view.country} onChangeText={(value) => setView({...shell.setCountry(value)})} placeholder="US" />
            <PrimaryButton label="Search churches" onPress={() => run(() => shell.openChurches())} />
            {view.churches.map((church) => (
              <Card
                key={church.church_id}
                title={church.display_name}
                meta={`${church.city}, ${church.region}${church.country_code ? ` · ${church.country_code}` : ''} · ${church.source_label}`}
                onPress={() => run(() => shell.openChurch(church.public_slug))}
                accessibilityHint="Open participating church"
              />
            ))}
            <PrimaryButton label={view.session ? 'Home' : 'Back to welcome'} onPress={() => view.session ? run(() => shell.refreshHome()) : setView({...shell.openWorkspaceHome()})} />
          </>
        ) : null}

        {view.route === 'church' ? (
          <>
            <Body>{view.selectedChurch?.display_name}</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedChurch?.display_name || view.selectedChurch?.city || 'Church'}
              meta={`${view.selectedChurch?.city || ''}${view.selectedChurch?.region ? `, ${view.selectedChurch.region}` : ''}${view.selectedChurch?.country_code ? ` · ${view.selectedChurch.country_code}` : ''}${view.selectedChurch?.directory_status ? ` · ${view.selectedChurch.directory_status}` : ''} · ${view.selectedChurch?.source_label || ''}`}
            />
            {view.selectedChurch?.public_slug ? (
              <PrimaryButton
                label="Reload church"
                onPress={() => run(() => shell.openChurch(view.selectedChurch.public_slug))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton
              label={view.session ? 'Request assistance here' : 'Sign in to request assistance'}
              onPress={() => setView({...view.session ? shell.openRequestFromChurch() : shell.openSignIn()})}
            />
            <PrimaryButton label={view.session ? 'Home' : 'Back to welcome'} onPress={() => view.session ? run(() => shell.refreshHome()) : setView({...shell.openWorkspaceHome()})} />
          </>
        ) : null}

        {view.route === 'testimonies' ? (
          <>
            <Body>Testimonies</Body>
            <Muted>{view.status}</Muted>
            <Field label="Subject" value={view.testimonyQuery} onChangeText={(value) => setView({...shell.setTestimonyQuery(value)})} />
            <PrimaryButton label="Search testimonies" onPress={() => run(() => shell.openTestimonies())} />
            <PrimaryButton label="Create a consent-first testimony draft" onPress={() => setView({...shell.openTestimonyDraft()})} />
            {(view.testimonies || []).map((item) => (
              <Card
                key={item.testimony_id}
                title={item.title}
                meta={`${item.speaker_role} · ${(item.subject_tags || []).join(', ')}`}
                onPress={() => run(() => shell.openTestimony(item.testimony_id))}
                accessibilityHint="Open published testimony"
              />
            ))}
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'testimony-create' ? (
          <TestimonyComposer
            draft={view.testimonyDraft}
            audiences={view.testimonyAudiences}
            onTitleChange={(value) => setView({...shell.setTestimonyTitle(value)})}
            onTranscriptChange={(value) => setView({...shell.setTestimonyTranscript(value)})}
            onAudienceChange={(value) => setView({...shell.setTestimonyAudience(value)})}
            onConsentChange={(name, value) => setView({...shell.setTestimonyConsent(name, value)})}
            onReview={() => run(() => shell.reviewTestimonyDraft())}
            onBrowse={() => run(() => shell.openTestimonies())}
            onHome={() => run(() => shell.refreshHome())}
            disabled={view.phase === 'loading'}
          />
        ) : null}

        {view.route === 'testimony-review' ? (
          <TestimonyReview
            draft={view.testimonyDraft}
            audiences={view.testimonyAudiences}
            onEdit={() => setView({...shell.editTestimonyDraft()})}
            onRequestWithdrawal={() => setView({...shell.requestTestimonyWithdrawal()})}
            onCancelWithdrawal={() => setView({...shell.cancelTestimonyWithdrawal()})}
            onConfirmWithdrawal={() => setView({...shell.confirmTestimonyWithdrawal()})}
            onBrowse={() => run(() => shell.openTestimonies())}
            onHome={() => run(() => shell.refreshHome())}
          />
        ) : null}

        {view.route === 'request' ? (
          <>
            <Body>Human routing only. Call 911 for an emergency. No priest is promised.</Body>
            {view.categories.map((name) => (
              <Card
                key={name}
                title={name}
                meta={name === view.category ? 'Selected' : 'Tap to select'}
                onPress={() => setView({...shell.setCategory(name)})}
                accessibilityHint="Select request category"
              />
            ))}
            <Field label="Request notes" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Submit for human routing" onPress={() => run(() => shell.submitRequest())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Submit on behalf of another person" onPress={() => run(() => shell.submitOnBehalf())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'requests' ? (
          <>
            <Body>Your pastoral requests</Body>
            <Muted>{view.status}</Muted>
            {view.requests.map((item) => (
              <Card
                key={item.request_id}
                title={item.category}
                meta={`${item.status}${item.urgency ? ` · ${item.urgency}` : ''}${item.summary ? ` · ${item.summary}` : ''} · availability promised: false`}
                onPress={() => run(() => shell.openRequestDetail(item.request_id))}
                accessibilityHint="Open pastoral request"
              />
            ))}
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'priest-queue' ? (
          <>
            <Body>Priest human queue. Call 911 for an emergency. Review is human. Nothing is dispatched.</Body>
            <Muted>{view.status}</Muted>
            {view.priestQueue.map((item) => (
              <Card
                key={item.request_id}
                title={item.category}
                meta={`${item.status} · ${item.urgency || 'ROUTINE'} · dispatch: false · tap to review`}
                onPress={() => run(() => shell.openPriestReview(item.request_id))}
                accessibilityHint="Open human priest review"
              />
            ))}
            <PrimaryButton label="Refresh queue" onPress={() => run(() => shell.openPriestQueue())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'request-detail' ? (
          <>
            <Body>{view.selectedRequest?.category}</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedRequest?.status}
              meta={`${view.selectedRequest?.urgency ? `${view.selectedRequest.urgency} · ` : ''}${view.selectedRequest?.summary || ''} · dispatch: false`}
            />
            {view.selectedRequest?.request_id ? (
              <PrimaryButton
                label="Reload request"
                onPress={() => run(() => shell.openRequestDetail(view.selectedRequest.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedRequest?.request_id && view.selectedRequest?.status === 'SUBMITTED' ? (
              <PrimaryButton
                label="Cancel this request"
                onPress={() => run(() => shell.cancelRequest(view.selectedRequest.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Back to my requests" onPress={() => run(() => shell.openMyRequests())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'priest-review' ? (
          <>
            <Body>Human priest review. Call 911 for an emergency. No dispatch.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedRequest?.category || 'Pastoral request'}
              meta={[
                view.selectedRequest?.summary,
                `Status: ${view.selectedRequest?.status || 'SUBMITTED'}`,
                `Urgency: ${view.selectedRequest?.urgency || 'ROUTINE'}`,
                `Routing: ${view.selectedRequest?.routing || 'HUMAN'}`,
                `Dispatch: ${String(Boolean(view.selectedRequest?.dispatch))}`,
                `Availability promised: ${String(Boolean(view.selectedRequest?.immediate_availability_promised))}`,
                view.selectedRequest?.emergency_guidance
              ].filter(Boolean).join('\n')}
            />
            {view.selectedRequest?.request_id ? (
              <PrimaryButton
                label="Reload priest review"
                onPress={() => run(() => shell.openPriestReview(view.selectedRequest.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Back to priest queue" onPress={() => run(() => shell.openPriestQueue())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'intention-drafts' ? (
          <IntentionList
            state={view.intentionDraft}
            onAdd={() => setView({...shell.startLocalIntention()})}
            onOpen={(localId) => setView({...shell.openLocalIntention(localId)})}
            onConnected={() => run(() => shell.openIntentions())}
            onHome={() => run(() => shell.refreshHome())}
          />
        ) : null}

        {view.route === 'intention-compose' ? (
          <IntentionComposer
            draft={view.intentionDraft.draft}
            onTextChange={(value) => setView({...shell.setLocalIntentionText(value)})}
            onContinue={() => setView({...shell.openLocalIntentionVisibility()})}
            onList={() => setView({...shell.openIntentionDrafts()})}
            onHome={() => run(() => shell.refreshHome())}
            disabled={view.phase === 'loading'}
          />
        ) : null}

        {view.route === 'intention-visibility' ? (
          <IntentionVisibility
            draft={view.intentionDraft.draft}
            audiences={view.intentionAudiences}
            onAudienceChange={(value) => setView({...shell.setLocalIntentionAudience(value)})}
            onDisplayNameChange={(value) => setView({...shell.setLocalIntentionDisplayNameRequested(value)})}
            onAudienceUnderstoodChange={(value) => setView({...shell.setLocalIntentionAudienceUnderstood(value)})}
            onReview={() => run(() => shell.reviewLocalIntention())}
            onEdit={() => setView({...shell.editLocalIntention()})}
            onHome={() => run(() => shell.refreshHome())}
            disabled={view.phase === 'loading'}
          />
        ) : null}

        {view.route === 'intention-review-local' ? (
          <IntentionReview
            state={view.intentionDraft}
            audiences={view.intentionAudiences}
            onSave={() => run(() => shell.saveLocalIntention())}
            onEdit={() => setView({...shell.editLocalIntention()})}
            onList={() => setView({...shell.openIntentionDrafts()})}
            onHome={() => run(() => shell.refreshHome())}
            disabled={view.phase === 'loading'}
          />
        ) : null}

        {view.route === 'intention-saved-local' ? (
          <IntentionSaved
            state={view.intentionDraft}
            onOpen={(localId) => setView({...shell.openLocalIntention(localId)})}
            onAnother={() => setView({...shell.startLocalIntention()})}
            onList={() => setView({...shell.openIntentionDrafts()})}
            onHome={() => run(() => shell.refreshHome())}
          />
        ) : null}

        {view.route === 'intention-detail-local' ? (
          <IntentionDetail
            state={view.intentionDraft}
            onEdit={(localId) => setView({...shell.startLocalIntention(localId)})}
            onRequestClear={(localId) => setView({...shell.requestLocalIntentionWithdrawal(localId)})}
            onCancelClear={() => setView({...shell.cancelLocalIntentionWithdrawal()})}
            onConfirmClear={() => setView({...shell.confirmLocalIntentionWithdrawal()})}
            onList={() => setView({...shell.openIntentionDrafts()})}
            onHome={() => run(() => shell.refreshHome())}
          />
        ) : null}

        {view.route === 'intentions' ? (
          <>
            <Body>Private prayer intentions</Body>
            <Muted>{view.status}</Muted>
            {view.intentions.map((item) => (
              <Card
                key={item.intention_id}
                title={item.privacy_scope}
                meta={item.intention_text}
                onPress={() => run(() => shell.openIntention(item.intention_id))}
                accessibilityHint="Open private prayer intention"
              />
            ))}
            <Field label="Intention" value={view.intentionText} onChangeText={(value) => setView({...shell.setIntentionText(value)})} />
            <PrimaryButton label="Save private intention" onPress={() => run(() => shell.submitIntention())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'intention' ? (
          <>
            <Body>Private prayer intention. Not dispatched.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedIntention?.privacy_scope || 'PRIVATE'}
              meta={`${view.selectedIntention?.intention_text || ''} · dispatch: false`}
            />
            {view.selectedIntention?.intention_id ? (
              <PrimaryButton
                label="Reload intention"
                onPress={() => run(() => shell.openIntention(view.selectedIntention.intention_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All intentions" onPress={() => run(() => shell.openIntentions())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'opportunities' ? (
          <>
            <Body>Mercy opportunities</Body>
            <Muted>{view.status}</Muted>
            {(view.workCategories || ['', 'CORPORAL', 'SPIRITUAL']).map((name) => (
              <Card
                key={name || 'all'}
                title={name || 'All works'}
                meta={name === view.workCategory ? 'Selected work category' : 'Tap to select work category'}
                onPress={() => setView({...shell.setWorkCategory(name)})}
                accessibilityHint="Select corporal or spiritual works of mercy"
              />
            ))}
            <PrimaryButton label="Filter opportunities" onPress={() => run(() => shell.openOpportunities())} />
            {view.opportunities.map((item) => (
              <Card
                key={item.opportunity_id}
                title={item.title}
                meta={`${item.work_category} · ${item.summary || ''} · ${item.signup_count}/${item.capacity}${item.seats_remaining == null ? '' : ` · ${item.seats_remaining} seats left`} · tap to open`}
                onPress={() => run(() => shell.openOpportunity(item.opportunity_id))}
                accessibilityHint="Open mercy opportunity"
              />
            ))}
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'learn' ? (
          <>
            <Body>Learn. Theological questions stay under human review.</Body>
            <Muted>{view.status}</Muted>
            {view.learn.map((item) => (
              <Card
                key={item.resource_id}
                title={item.title}
                meta={`${item.resource_kind} · ${item.summary}`}
                onPress={() => run(() => shell.openLearnDetail(item.resource_id))}
                accessibilityHint="Open published resource"
              />
            ))}
            {(view.questions || []).map((item) => (
              <Card
                key={item.question_id || item.intention_id}
                title={item.question_text}
                meta={`${item.moderation_state || 'PENDING_REVIEW'} · autonomous: false`}
                onPress={() => run(() => shell.openQuestion(item.question_id || item.intention_id))}
                accessibilityHint="Open theological question"
              />
            ))}
            <Field
              label="Theological question"
              value={view.questionText}
              onChangeText={(value) => setView({...shell.setQuestionText(value)})}
              placeholder="Human review only. No autonomous answer."
            />
            <PrimaryButton label="Submit theological question" onPress={() => run(() => shell.submitQuestion())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload learn" onPress={() => run(() => shell.openLearn())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'opportunity' ? (
          <>
            <Body>Mercy opportunity. Signup is requested, not dispatched.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedOpportunity?.title || 'Opportunity'}
              meta={`${view.selectedOpportunity?.work_category || ''} · ${view.selectedOpportunity?.summary || ''} · ${view.selectedOpportunity?.signup_count || 0}/${view.selectedOpportunity?.capacity || 0}${view.selectedOpportunity?.seats_remaining == null ? '' : ` · ${view.selectedOpportunity.seats_remaining} seats left`} · dispatch: false`}
            />
            {view.selectedOpportunity?.opportunity_id ? (
              <>
                <PrimaryButton
                  label="Request volunteer signup"
                  onPress={() => run(() => shell.signupOpportunity(view.selectedOpportunity.opportunity_id))}
                  disabled={view.phase === 'loading'}
                />
                <PrimaryButton
                  label="Reload opportunity"
                  onPress={() => run(() => shell.openOpportunity(view.selectedOpportunity.opportunity_id))}
                  disabled={view.phase === 'loading'}
                />
              </>
            ) : null}
            <PrimaryButton label="All opportunities" onPress={() => run(() => shell.openOpportunities())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'signup' ? (
          <>
            <Body>Volunteer signup requested. A human still reviews it.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedSignup ? (
              <Card
                title={view.selectedSignup.signup_id || 'Signup'}
                meta={`${view.selectedSignup.status || 'REQUESTED'} · dispatch: ${String(Boolean(view.selectedSignup.dispatch))}`}
              />
            ) : null}
            {view.selectedSignup?.signup_id ? (
              <PrimaryButton
                label="Reload signup"
                onPress={() => run(() => shell.openSignup(view.selectedSignup.signup_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedSignup?.signup_id && view.selectedSignup?.status === 'REQUESTED' ? (
              <>
                <PrimaryButton
                  label="Confirm volunteer signup"
                  onPress={() => run(() => shell.confirmSignup(view.selectedSignup.signup_id))}
                  disabled={view.phase === 'loading'}
                />
                <PrimaryButton
                  label="Cancel volunteer signup"
                  onPress={() => run(() => shell.cancelSignup(view.selectedSignup.signup_id))}
                  disabled={view.phase === 'loading'}
                />
              </>
            ) : null}
            {view.selectedOpportunity?.opportunity_id ? (
              <PrimaryButton
                label="Back to opportunity"
                onPress={() => run(() => shell.openOpportunity(view.selectedOpportunity.opportunity_id))}
              />
            ) : null}
            <PrimaryButton label="All opportunities" onPress={() => run(() => shell.openOpportunities())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'learn-detail' ? (
          <>
            <Body>Published educational resource</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedLearn?.title || 'Resource'}
              meta={`${view.selectedLearn?.resource_kind || ''} · ${view.selectedLearn?.summary || ''} · dispatch: false`}
            />
            {view.selectedLearn?.resource_id ? (
              <PrimaryButton
                label="Reload resource"
                onPress={() => run(() => shell.openLearnDetail(view.selectedLearn.resource_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All resources" onPress={() => run(() => shell.openLearn())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'testimony' ? (
          <>
            <Body>Published lay testimony. Not dispatched.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedTestimony?.title || 'Testimony'}
              meta={`${view.selectedTestimony?.speaker_role || ''} · ${(view.selectedTestimony?.subject_tags || []).join(', ')}`}
            />
            {view.selectedTestimony?.testimony_id ? (
              <PrimaryButton
                label="Reload testimony"
                onPress={() => run(() => shell.openTestimony(view.selectedTestimony.testimony_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedTestimony?.testimony_id && !view.selectedTestimony?.withdrawn ? (
              <>
                <PrimaryButton
                  label="Archive this testimony"
                  onPress={() => run(() => shell.archiveTestimony(view.selectedTestimony.testimony_id))}
                  disabled={view.phase === 'loading'}
                />
                <PrimaryButton
                  label="Withdraw this testimony"
                  onPress={() => run(() => shell.withdrawTestimony(view.selectedTestimony.testimony_id))}
                  disabled={view.phase === 'loading'}
                />
              </>
            ) : null}
            <PrimaryButton label="Archive copies" onPress={() => run(() => shell.openArchives())} />
            <PrimaryButton label="All testimonies" onPress={() => run(() => shell.openTestimonies())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'events' ? (
          <>
            <Body>Published parish activities and ministry announcements.</Body>
            <Muted>{view.status}</Muted>
            {(view.events || []).map((item) => (
              <Card
                key={item.event_id}
                title={item.title}
                meta={`${item.post_type}${item.event_date ? ` · ${item.event_date}` : ''}${item.start_minute == null ? '' : ` · minute ${item.start_minute}`} · ${item.subscribed ? 'in-app subscribed' : 'not subscribed'} · dispatch: false`}
                onPress={() => run(() => shell.openEvent(item.event_id))}
                accessibilityHint="Open parish activity"
              />
            ))}
            <PrimaryButton label="Reload parish events" onPress={() => run(() => shell.openEvents())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'event' ? (
          <>
            <Body>Published parish activity. Not dispatched.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedEvent ? (
              <Card
                title={view.selectedEvent.title}
                meta={`${view.selectedEvent.post_type} · ${view.selectedEvent.body || ''}${view.selectedEvent.event_date ? ` · ${view.selectedEvent.event_date}` : ''}${view.selectedEvent.start_minute == null ? '' : ` · minute ${view.selectedEvent.start_minute}`} · ${view.selectedEvent.subscribed ? 'in-app subscribed' : 'not subscribed'} · live email: false`}
              />
            ) : null}
            {view.selectedEvent?.event_id ? (
              <PrimaryButton
                label="Reload parish activity"
                onPress={() => run(() => shell.openEvent(view.selectedEvent.event_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedEvent?.event_id && !view.selectedEvent?.subscribed ? (
              <PrimaryButton
                label="Subscribe in-app"
                onPress={() => run(() => shell.subscribeEvent(view.selectedEvent.event_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedEvent?.event_id && view.selectedEvent?.subscribed ? (
              <PrimaryButton
                label="Unsubscribe in-app"
                onPress={() => run(() => shell.unsubscribeEvent(view.selectedEvent.event_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All parish events" onPress={() => run(() => shell.openEvents())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'settings' ? (
          <>
            <Body>Lay profile settings. Language stays English until Hebrew and Yiddish are approved.</Body>
            <Muted>{view.status}</Muted>
            {view.settings ? (
              <Card
                title={view.settings.display_name}
                meta={`Language: ${view.settings.preferred_language || 'en'} · privacy: ${view.settings.privacy_level || 'PRIVATE'} · large text: ${String(Boolean(view.settings.large_text))} · high contrast: ${String(Boolean(view.settings.high_contrast))} · reduce motion: ${String(Boolean(view.settings.reduce_motion))} · PWA installed: false · Hebrew/Yiddish approved: false · clergy inferred: false`}
              />
            ) : null}
            <PrimaryButton label="Reload account settings" onPress={() => run(() => shell.openSettings())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Save English private profile" onPress={() => run(() => shell.saveSettings())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse clergy shopping grant" onPress={() => run(() => shell.refuseClergyProfile())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse website MyWorks opportunities" onPress={() => run(() => shell.refuseWebsiteOpportunities())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Admin MyWorks" onPress={() => run(() => shell.openMyworksAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'admin-myworks' ? (
          <>
            <Body>MyWorks admin overlay. Verification, duty, routing, and review stay empty until a separate grant. Dispatch stays refused.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title="Module grant ungranted"
              meta={`verification: ${view.adminMyworks?.verification?.length || 0} · duty: ${view.adminMyworks?.duty?.length || 0} · routing: ${view.adminMyworks?.routing?.length || 0} · review: ${view.adminMyworks?.review?.length || 0} · dispatch: false · live email: false`}
            />
            {(view.adminMyworks?.verification || []).map((item) => (
              <Card
                key={item.verification_id}
                title={item.label || 'Verification'}
                meta="dispatch: false"
                onPress={() => run(() => shell.openAdminVerification(item.verification_id))}
                accessibilityHint="Open verification row"
              />
            ))}
            {(view.adminMyworks?.duty || []).map((item) => (
              <Card
                key={item.duty_id}
                title={item.label || 'Duty'}
                meta="dispatch: false"
                onPress={() => run(() => shell.openAdminDuty(item.duty_id))}
                accessibilityHint="Open duty row"
              />
            ))}
            {(view.adminMyworks?.routing || []).map((item) => (
              <Card
                key={item.routing_id}
                title={item.label || 'Routing'}
                meta="dispatch: false"
                onPress={() => run(() => shell.openAdminMyworksRouting(item.routing_id))}
                accessibilityHint="Open admin routing row"
              />
            ))}
            {(view.adminMyworks?.review || []).map((item) => (
              <Card
                key={item.review_id}
                title={item.label || 'Review'}
                meta="dispatch: false"
                onPress={() => run(() => shell.openAdminReview(item.review_id))}
                accessibilityHint="Open review row"
              />
            ))}
            <PrimaryButton label="Inspect verification" onPress={() => run(() => shell.openAdminVerification(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect duty" onPress={() => run(() => shell.openAdminDuty(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect admin routing" onPress={() => run(() => shell.openAdminMyworksRouting(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect review" onPress={() => run(() => shell.openAdminReview(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload admin MyWorks" onPress={() => run(() => shell.openMyworksAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse MyWorks module-admin grant" onPress={() => run(() => shell.refuseMyworksAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Account settings" onPress={() => run(() => shell.openSettings())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'admin-verification' ? (
          <>
            <Body>Verification row. Dispatch stays refused. Live email stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAdminVerification ? (
              <Card title={view.selectedAdminVerification.label || 'Verification'} meta="dispatch: false · live email: false" />
            ) : null}
            <PrimaryButton label="Admin MyWorks" onPress={() => run(() => shell.openMyworksAdmin())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'admin-duty' ? (
          <>
            <Body>Duty row. Dispatch stays refused. Live email stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAdminDuty ? (
              <Card title={view.selectedAdminDuty.label || 'Duty'} meta="dispatch: false · live email: false" />
            ) : null}
            <PrimaryButton label="Admin MyWorks" onPress={() => run(() => shell.openMyworksAdmin())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'admin-myworks-routing' ? (
          <>
            <Body>Admin routing row. Dispatch stays refused. Live email stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAdminRouting ? (
              <Card title={view.selectedAdminRouting.label || 'Routing'} meta="dispatch: false · live email: false" />
            ) : null}
            <PrimaryButton label="Admin MyWorks" onPress={() => run(() => shell.openMyworksAdmin())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'admin-review' ? (
          <>
            <Body>Review row. Dispatch stays refused. Live email stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAdminReview ? (
              <Card title={view.selectedAdminReview.label || 'Review'} meta="dispatch: false · live email: false" />
            ) : null}
            <PrimaryButton label="Admin MyWorks" onPress={() => run(() => shell.openMyworksAdmin())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'donate' ? (
          <>
            <Body>Uncharged Offertory charity handoff. No payment instrument is stored here.</Body>
            <Muted>{view.status}</Muted>
            {(view.charityIntents || []).map((item) => (
              <Card
                key={item.charity_id || item.intent_id}
                title={item.donor_reference || item.charity_id}
                meta={`${item.visibility || 'NAMED'} · ${(Number(item.amount_cents || 0) / 100).toFixed(2)} ${item.currency_code || 'USD'} · charged: false`}
                onPress={() => run(() => shell.openCharityIntent(item.charity_id || item.intent_id))}
                accessibilityHint="Open charity handoff"
              />
            ))}
            <PrimaryButton label="Record uncharged charity handoff" onPress={() => run(() => shell.submitCharityIntent())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload charity programs" onPress={() => run(() => shell.openDonate())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'donation' ? (
          <>
            <Body>Uncharged Offertory charity handoff. No payment is attempted.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedCharity ? (
              <Card
                title={view.selectedCharity.donor_reference || view.selectedCharity.charity_id}
                meta={`${view.selectedCharity.visibility || 'NAMED'} · ${(Number(view.selectedCharity.amount_cents || 0) / 100).toFixed(2)} ${view.selectedCharity.currency_code || 'USD'} · charged: false · dispatch: false`}
              />
            ) : null}
            {view.selectedCharity?.charity_id || view.selectedCharity?.intent_id ? (
              <PrimaryButton
                label="Reload charity handoff"
                onPress={() => run(() => shell.openCharityIntent(view.selectedCharity.charity_id || view.selectedCharity.intent_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All charity programs" onPress={() => run(() => shell.openDonate())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'question' ? (
          <>
            <Body>Theological question. Human review. No autonomous answer.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedQuestion ? (
              <Card
                title={view.selectedQuestion.question_text}
                meta={`${view.selectedQuestion.review_state || 'SUBMITTED'} · autonomous: false · human review: true · delivered: ${String(Boolean(view.selectedQuestion.delivered))}`}
              />
            ) : null}
            {view.selectedQuestion?.question_id || view.selectedQuestion?.intention_id ? (
              <PrimaryButton
                label="Reload theological question"
                onPress={() => run(() => shell.openQuestion(view.selectedQuestion.question_id || view.selectedQuestion.intention_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedQuestion?.question_id || view.selectedQuestion?.intention_id ? (
              <PrimaryButton
                label="Record human safety review"
                onPress={() => run(() => shell.reviewQuestion(view.selectedQuestion.question_id || view.selectedQuestion.intention_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Learn" onPress={() => run(() => shell.openLearn())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'interviews' ? (
          <>
            <Body>Consented biographical interview drafts. Unpublished. Not dispatched.</Body>
            <Muted>{view.status}</Muted>
            {(view.interviews || []).map((item) => (
              <Card
                key={item.interview_id}
                title={item.interview_id}
                meta={`draft: ${String(Boolean(item.draft))} · published: ${String(Boolean(item.published))} · consent: ${String(Boolean(item.consent_recorded))}`}
                onPress={() => run(() => shell.openInterview(item.interview_id))}
                accessibilityHint="Open interview draft"
              />
            ))}
            <PrimaryButton label="Record consented interview draft" onPress={() => run(() => shell.submitInterview())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload interview drafts" onPress={() => run(() => shell.openInterviews())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'interview' ? (
          <>
            <Body>Consented biographical interview draft. Unpublished. Not dispatched.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedInterview ? (
              <Card
                title={view.selectedInterview.interview_id}
                meta={`draft: ${String(Boolean(view.selectedInterview.draft))} · published: false · consent: ${String(Boolean(view.selectedInterview.consent_recorded))}`}
              />
            ) : null}
            {view.selectedInterview?.interview_id ? (
              <PrimaryButton
                label="Reload interview draft"
                onPress={() => run(() => shell.openInterview(view.selectedInterview.interview_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All interview drafts" onPress={() => run(() => shell.openInterviews())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'archives' ? (
          <>
            <Body>Consented archive copies. Preserve for future generations. Not dispatched.</Body>
            <Muted>{view.status}</Muted>
            {(view.archives || []).map((item) => (
              <Card
                key={item.archive_id}
                title={item.title || item.archive_id}
                meta={`consented: ${String(Boolean(item.consented_archive))} · published: false`}
                onPress={() => run(() => shell.openArchive(item.archive_id))}
                accessibilityHint="Open archive copy"
              />
            ))}
            <PrimaryButton label="Reload archive copies" onPress={() => run(() => shell.openArchives())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="All testimonies" onPress={() => run(() => shell.openTestimonies())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'archive' ? (
          <>
            <Body>Consented archive copy. Preserve for future generations. Not dispatched.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedArchive ? (
              <Card
                title={view.selectedArchive.title || view.selectedArchive.archive_id}
                meta={`consented: ${String(Boolean(view.selectedArchive.consented_archive))} · published: false`}
              />
            ) : null}
            {view.selectedArchive?.archive_id ? (
              <PrimaryButton
                label="Reload archive copy"
                onPress={() => run(() => shell.openArchive(view.selectedArchive.archive_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All archive copies" onPress={() => run(() => shell.openArchives())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        <WebsiteSurfaceScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Home"
          onBack={() => run(() => shell.refreshHome())}
        />
        <NativeUxScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Home"
          onBack={() => run(() => shell.refreshHome())}
        />
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper}
});
