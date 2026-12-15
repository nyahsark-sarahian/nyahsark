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
import {createParishAssistanceApi} from './src/client.mjs';
import {createParishAssistanceShell} from './src/shell.mjs';

export default function App() {
  const session = useMemo(() => createLocalSession({appId: 'parish-assistance', storage: memoryStorage()}), []);
  const client = useMemo(() => createParishAssistanceApi({
    baseUrl: resolveApiBase({
      env: typeof process !== 'undefined' ? process.env : {},
      platform: Platform.OS
    }),
    getSubject: () => session.getSession()?.subject
  }), [session]);
  const shell = useMemo(() => createParishAssistanceShell({session, client}), [session, client]);
  const [view, setView] = useState(() => shell.getView());

  async function run(action) {
    setView({...shell.getView(), phase: 'loading', error: null});
    try {
      setView({...await action()});
    } catch (error) {
      setView({...shell.getView(), phase: 'error', error: error.message});
    }
  }

  const accepted = (view.selected?.assignments || []).find((item) => item.state === 'ACCEPTED');
  const requestCompleted = (view.selected?.status_events || []).some((item) => item.to_status === 'COMPLETED');
  const requestCancelled = (view.selected?.status_events || []).some((item) => item.to_status === 'CANCELLED');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Screen
        largeText={Boolean(view.nativeUx?.accessibility?.large_text)}
        highContrast={Boolean(view.nativeUx?.accessibility?.high_contrast)}
        reduceMotion={Boolean(view.nativeUx?.accessibility?.reduce_motion)}
      >
        <Muted>Catholic only · Concept 08 native app</Muted>
        <Heading>Parish assistance</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <NativeUxBanners nativeUx={view.nativeUx} />
        <PhaseBanner phase={view.phase} emptyLabel={view.emptyLabel} />
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Call local emergency services for immediate danger. Notices stay queued. No live email.</Body>
            <Field label="Display name" value={view.displayName} onChangeText={(value) => setView({...shell.setDisplayName(value)})} />
            <PrimaryButton label="Start local session" onPress={() => run(() => shell.signIn())} />
          </>
        ) : null}

        {view.route === 'home' ? (
          <>
            <Body>Signed in as {view.session?.display_name}. Select the type of assistance. Not 911.</Body>
            <Muted>{view.status}</Muted>
            {view.categories.map((category) => (
              <Card
                key={category.category_id}
                title={category.display_name}
                meta={`${category.parent_id ? 'Subcategory · ' : ''}${category.category_id === view.categoryId ? 'Selected' : 'Tap to select'} · proposed sandbox`}
                onPress={() => setView({...shell.setCategoryId(category.category_id)})}
                accessibilityHint="Select assistance category"
              />
            ))}
            {view.categoryId ? (
              <PrimaryButton
                label="Open selected category"
                onPress={() => run(() => shell.openCategory(view.categoryId))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.requests.map((item) => (
              <Card
                key={item.request_id}
                title={item.status}
                meta={`${item.category_id || 'Request'}${item.created_at == null ? '' : ` · ${item.created_at}`} · ${item.summary} · public directory: false`}
                onPress={() => run(() => shell.openRequestDetail(item.request_id))}
                accessibilityHint="Open assistance request"
              />
            ))}
            {(view.accessibilityFacts || []).map((item) => (
              <Card
                key={item.fact_id}
                title={item.feature_category}
                meta={`${item.fact_summary} · promised: false`}
                onPress={() => run(() => shell.openAccessibilityFact(item.fact_id))}
                accessibilityHint="Open published accessibility fact"
              />
            ))}
            <PrimaryButton label="Refresh my requests" onPress={() => run(() => shell.openMine())} />
            <PrimaryButton label="New assistance request" onPress={() => setView({...shell.openRequest()})} />
            <PrimaryButton label="Minister queue" onPress={() => run(() => shell.openMinisterQueue())} />
            <PrimaryButton label="Fail-closed routing queue" onPress={() => run(() => shell.openRoutingQueue())} />
            <PrimaryButton label="Admin schedule" onPress={() => run(() => shell.openAdminSchedule())} />
            <PrimaryButton label="Admin category policy" onPress={() => run(() => shell.openAdminConfig())} />
            <PrimaryButton label="Accessibility" onPress={() => run(() => shell.openAccessibility())} />
            <PrimaryButton label="Human triage" onPress={() => setView({...shell.openTriage()})} />
            <PrimaryButton label="Notification settings" onPress={() => run(() => shell.openSettings())} />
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
          </>
        ) : null}

        {view.route === 'request' ? (
          <>
            <Body>Existing parish-assistance schema. Not 911.</Body>
            {view.categories.map((category) => (
              <Card
                key={category.category_id}
                title={category.display_name}
                meta={`${category.parent_id ? 'Subcategory · ' : ''}${category.category_id === view.categoryId ? 'Selected' : 'Tap to select'} · proposed sandbox`}
                onPress={() => setView({...shell.setCategoryId(category.category_id)})}
                accessibilityHint="Select assistance category"
              />
            ))}
            {view.categoryId ? (
              <PrimaryButton
                label="Open selected category"
                onPress={() => run(() => shell.openCategory(view.categoryId))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <Field label="Request notes" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <Body>If requesting for another person, choose relationship and authority. No dispatch.</Body>
            {(view.delegationRelationships || []).map((item) => (
              <Card
                key={item.value}
                title={item.label}
                meta={item.value === view.delegationRelationship ? 'Selected relationship' : 'Tap to select relationship'}
                onPress={() => setView({...shell.setDelegationRelationship(item.value)})}
                accessibilityHint="Select authorized relationship"
              />
            ))}
            {(view.delegationAuthorityBases || []).map((item) => (
              <Card
                key={item.value}
                title={item.label}
                meta={item.value === view.delegationAuthority ? 'Selected authority' : 'Tap to select authority'}
                onPress={() => setView({...shell.setDelegationAuthority(item.value)})}
                accessibilityHint="Select permission or authority basis"
              />
            ))}
            <PrimaryButton label="Submit request" onPress={() => run(() => shell.submitRequest())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Submit on behalf of another person" onPress={() => run(() => shell.submitOnBehalf())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'category' ? (
          <>
            <Body>Assistance category. Human intake only. Not 911.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedCategory ? (
              <Card
                title={view.selectedCategory.display_name}
                meta={`${view.selectedCategory.public_code}${view.selectedCategory.parent_id ? ' · subcategory' : ''} · proposed sandbox · faith: ${view.selectedCategory.faith_scope || 'CATHOLIC'} · emergency: false`}
              />
            ) : null}
            {view.selectedCategory?.category_id ? (
              <PrimaryButton
                label="Reload category"
                onPress={() => run(() => shell.openCategory(view.selectedCategory.category_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Back to request" onPress={() => setView({...shell.openRequest()})} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'queue' ? (
          <>
            <Body>Minister queue. Human assignment only. Not 911.</Body>
            <Muted>{view.status}</Muted>
            <Body>Open requests</Body>
            {(view.queue.open_requests || []).map((item) => (
              <Card
                key={item.request_id}
                title={item.summary}
                meta={`${item.category_id || 'Request'} · ${item.status} · tap to review before assigning`}
                onPress={() => run(() => shell.openQueueRequest(item.request_id))}
                accessibilityHint="Open request from the minister queue"
              />
            ))}
            {view.queue.open_requests?.[0] ? (
              <PrimaryButton
                label="Assign first open request"
                onPress={() => run(() => shell.assignOpen(view.queue.open_requests[0].request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <Body>Proposed assignments</Body>
            {(view.queue.proposed_assignments || []).map((item) => (
              <Card
                key={item.assignment_id}
                title={`${item.responder_role} ${item.state}`}
                meta={`${item.reason}${item.created_at == null ? '' : ` · ${item.created_at}`} · tap to open assignment`}
                onPress={() => run(() => shell.openAssignment(item.assignment_id))}
                accessibilityHint="Open proposed assignment"
              />
            ))}
            {view.queue.proposed_assignments?.[0] ? (
              <PrimaryButton
                label="Decline first proposed assignment"
                onPress={() => run(() => shell.rejectAssignment(view.queue.proposed_assignments[0].assignment_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <Body>Accepted work</Body>
            {(view.queue.accepted_assignments || []).map((item) => (
              <Card
                key={item.assignment_id}
                title={`${item.responder_role} ${item.state}`}
                meta={`${item.reason || ''}${item.created_at == null ? '' : ` · ${item.created_at}`} · tap to open assignment`}
                onPress={() => run(() => shell.openAssignment(item.assignment_id))}
                accessibilityHint="Open accepted assignment"
              />
            ))}
            <PrimaryButton label="Refresh queue" onPress={() => run(() => shell.openMinisterQueue())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Fail-closed routing queue" onPress={() => run(() => shell.openRoutingQueue())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Admin schedule" onPress={() => run(() => shell.openAdminSchedule())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'routing' ? (
          <>
            <Body>Fail-closed routing queue. Automatic assignment stays off. Sensitive narrative stays hidden.</Body>
            <Muted>{view.status}</Muted>
            {(view.routing?.items || []).map((item) => (
              <Card
                key={item.assignment_id || item.intake_request_id}
                title={item.assignment_status || 'PROPOSED'}
                meta={`${item.summary_preview || ''} · auto-assign: false · narrative hidden`}
                onPress={() => run(() => shell.openRoutingItem(item.assignment_id || item.intake_request_id))}
                accessibilityHint="Open routing proposal"
              />
            ))}
            <PrimaryButton label="Inspect routing proposal" onPress={() => run(() => shell.openRoutingItem(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload routing queue" onPress={() => run(() => shell.openRoutingQueue())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse admin routing API" onPress={() => run(() => shell.refuseAdminRouting())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to minister queue" onPress={() => run(() => shell.openMinisterQueue())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'request-detail' ? (
          <>
            <Body>Assistance request confirmation. No public directory. Notices stay queued.</Body>
            <Muted>{view.status}</Muted>
            {view.selected?.request_id ? (
              <Card
                title={view.selected.status}
                meta={`${view.selected.category_id || ''}${view.selected.created_at == null ? '' : ` · ${view.selected.created_at}`} · ${view.selected.summary || ''} · for self: ${String(view.selected.for_self !== false)} · contact: ${view.selected.preferred_contact || 'IN_APP'} · public directory: false · live email: false`}
              />
            ) : null}
            {(view.selected?.assignments || []).map((item) => (
              <Card
                key={item.assignment_id}
                title={`${item.responder_role || 'Minister'} · ${item.state}`}
                meta={`${item.reason || 'Human assignment. No availability promise.'}${item.created_at == null ? '' : ` · ${item.created_at}`}`}
                onPress={() => run(() => shell.openAssignment(item.assignment_id))}
                accessibilityHint="Open assignment"
              />
            ))}
            {(view.selected?.status_events || []).map((item) => (
              <Card
                key={item.event_id}
                title={`${item.from_status} → ${item.to_status}`}
                meta={`${item.note || ''}${item.created_at == null ? '' : ` · ${item.created_at}`}`}
                onPress={() => run(() => shell.openStatusEvent(item.event_id))}
                accessibilityHint="Open recorded status event"
              />
            ))}
            {(view.selected?.notices || []).map((item) => (
              <Card
                key={item.delivery_id}
                title={`${item.channel} · ${item.delivery_state}`}
                meta={`${item.template_code ? `${item.template_code} · ` : ''}${item.safe_copy || ''}${item.created_at == null ? '' : ` · ${item.created_at}`}`}
                onPress={() => run(() => shell.openNotice(item.delivery_id))}
                accessibilityHint="Open request notices"
              />
            ))}
            {(view.selected?.appointments || []).map((item) => (
              <Card
                key={item.appointment_id}
                title={`${item.state} · ${item.contact_mode}`}
                meta={`${item.starts_at == null ? '' : `starts ${item.starts_at}`}${item.ends_at == null ? '' : ` · ends ${item.ends_at}`}${item.timezone ? ` · ${item.timezone}` : ''} · tap to open`}
                onPress={() => run(() => shell.openAppointment(item.appointment_id))}
                accessibilityHint="Open appointment"
              />
            ))}
            {view.selected?.request_id ? (
              <PrimaryButton
                label="Reload request"
                onPress={() => run(() => shell.openRequestDetail(view.selected.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selected?.request_id ? (
              <PrimaryButton
                label="Correct contact in-app"
                onPress={() => run(() => shell.correctContact(view.selected.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selected?.request_id ? (
              <PrimaryButton
                label="Open queued notices"
                onPress={() => run(() => shell.openNotices(view.selected.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'notices' ? (
          <>
            <Body>Queued notices, status, and appointments</Body>
            <Muted>{view.status}</Muted>
            {(view.selected?.notices || []).map((item) => (
              <Card
                key={item.delivery_id}
                title={`${item.channel} · ${item.delivery_state}`}
                meta={`${item.template_code ? `${item.template_code} · ` : ''}${item.safe_copy || ''}${item.created_at == null ? '' : ` · ${item.created_at}`}`}
                onPress={() => run(() => shell.openNotice(item.delivery_id))}
                accessibilityHint="Open queued notice"
              />
            ))}
            {(view.selected?.status_events || []).map((item) => (
              <Card
                key={item.event_id}
                title={`${item.from_status} → ${item.to_status}`}
                meta={`${item.note || ''}${item.created_at == null ? '' : ` · ${item.created_at}`}`}
                onPress={() => run(() => shell.openStatusEvent(item.event_id))}
                accessibilityHint="Open recorded status event"
              />
            ))}
            {(view.selected?.appointments || []).map((item) => (
              <Card
                key={item.appointment_id}
                title={`${item.state} · ${item.contact_mode}`}
                meta={`${item.starts_at == null ? '' : `starts ${item.starts_at}`}${item.ends_at == null ? '' : ` · ends ${item.ends_at}`}${item.timezone ? ` · ${item.timezone}` : ''} · tap to open`}
                onPress={() => run(() => shell.openAppointment(item.appointment_id))}
                accessibilityHint="Open appointment"
              />
            ))}
            {view.selected?.request_id ? (
              <PrimaryButton
                label="Reload notices"
                onPress={() => run(() => shell.openNotices(view.selected.request_id, {fromQueue: view.returnRoute === 'queue'}))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selected?.request_id ? (
              <PrimaryButton
                label="Correct contact in-app"
                onPress={() => run(() => shell.correctContact(view.selected.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {accepted && !requestCompleted && !requestCancelled ? (
              <>
                <Body>Appointment contact</Body>
                {view.contactModes.map((mode) => (
                  <Card
                    key={mode}
                    title={mode.replace('_', ' ')}
                    meta={mode === view.appointmentMode ? 'Selected' : 'Tap to select'}
                    onPress={() => setView({...shell.setAppointmentMode(mode)})}
                    accessibilityHint="Select appointment contact"
                  />
                ))}
                <PrimaryButton
                  label="Propose appointment"
                  onPress={() => run(() => shell.proposeAppointment(view.selected.request_id, accepted.assignment_id, view.appointmentMode))}
                />
              </>
            ) : null}
            {view.selected?.request_id && !view.selected?.status_events?.some((item) => item.to_status === 'ASSIGNED') ? (
              <PrimaryButton
                label="Cancel this request"
                onPress={() => run(() => shell.cancelRequest(view.selected.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selected?.status_events?.some((item) => item.to_status === 'ASSIGNED' || item.to_status === 'SCHEDULED')
              && !view.selected?.status_events?.some((item) => item.to_status === 'COMPLETED' || item.to_status === 'CANCELLED') ? (
              <PrimaryButton
                label="Mark request completed"
                onPress={() => run(() => shell.completeRequest())}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.returnRoute === 'queue' ? (
              <PrimaryButton label="Back to minister queue" onPress={() => run(() => shell.openMinisterQueue())} />
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'assignment' ? (
          <>
            <Body>Human assignment. Email stays queued. Not 911.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAssignment ? (
              <Card
                title={`${view.selectedAssignment.responder_role} ${view.selectedAssignment.state}`}
                meta={`${view.selectedAssignment.reason ? `${view.selectedAssignment.reason} · ` : ''}${view.selectedAssignment.assignment_phase || view.selectedAssignment.state}${view.selectedAssignment.created_at == null ? '' : ` · ${view.selectedAssignment.created_at}`} · notes redacted · IN_SERVICE: false · live email: false`}
              />
            ) : null}
            {view.selectedAssignment?.assignment_id ? (
              <PrimaryButton
                label="Reload assignment"
                onPress={() => run(() => shell.openAssignment(view.selectedAssignment.assignment_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedAssignment?.state === 'ACCEPTED' && view.selectedAssignment?.assignment_id ? (
              <PrimaryButton
                label="Mark assignment ACTIVE for scheduler"
                onPress={() => run(() => shell.activateAssignment(view.selectedAssignment.assignment_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedAssignment?.state === 'PROPOSED' && view.selectedAssignment?.assignment_id ? (
              <PrimaryButton
                label="Accept assignment and open notices"
                onPress={() => run(() => shell.acceptAndOpen(view.selectedAssignment.assignment_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedAssignment?.request_id ? (
              <PrimaryButton
                label="Open request notices"
                onPress={() => run(() => shell.openQueueRequest(view.selectedAssignment.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Back to minister queue" onPress={() => run(() => shell.openMinisterQueue())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'status-event' ? (
          <>
            <Body>Recorded status. No aid promised. No live email.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedStatusEvent ? (
              <Card
                title={`${view.selectedStatusEvent.from_status} → ${view.selectedStatusEvent.to_status}`}
                meta={`${view.selectedStatusEvent.note || ''}${view.selectedStatusEvent.created_at == null ? '' : ` · ${view.selectedStatusEvent.created_at}`} · aid promised: false`}
              />
            ) : null}
            {view.selectedStatusEvent?.event_id ? (
              <PrimaryButton
                label="Reload status event"
                onPress={() => run(() => shell.openStatusEvent(view.selectedStatusEvent.event_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedStatusEvent?.request_id ? (
              <PrimaryButton
                label="Back to notices"
                onPress={() => run(() => shell.openNotices(view.selectedStatusEvent.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'appointment' ? (
          <>
            <Body>Appointment. Notices stay queued. No live email.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={`${view.appointment?.state || 'Appointment'} · ${view.appointment?.contact_mode || view.appointmentMode}`}
              meta={`${view.appointment?.starts_at == null ? '' : `starts ${view.appointment.starts_at}`}${view.appointment?.ends_at == null ? '' : ` · ends ${view.appointment.ends_at}`} · ${view.appointment?.timezone || 'America/New_York'} · live email: false`}
            />
            {view.appointment?.appointment_id ? (
              <PrimaryButton
                label="Reload appointment"
                onPress={() => run(() => shell.openAppointment(view.appointment.appointment_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.appointment?.state === 'PROPOSED' && view.appointment?.appointment_id && (view.appointment?.request_id || view.selected?.request_id) ? (
              <PrimaryButton
                label="Confirm appointment"
                onPress={() => run(() => shell.confirmAppointment(
                  view.appointment.appointment_id,
                  view.appointment.request_id || view.selected.request_id
                ))}
                accessibilityHint="Confirm proposed appointment"
              />
            ) : null}
            {view.appointment?.appointment_id && view.appointment?.assignment_id ? (
              <PrimaryButton
                label="Reschedule appointment"
                onPress={() => run(() => shell.rescheduleAppointment())}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.appointment?.appointment_id && ['PROPOSED', 'CONFIRMED'].includes(view.appointment?.state) ? (
              <PrimaryButton
                label="Cancel appointment"
                onPress={() => run(() => shell.cancelAppointment())}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton
              label="Back to request"
              onPress={() => run(() => shell.openNotices(view.appointment?.request_id || view.selected?.request_id))}
              disabled={view.phase === 'loading'}
            />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'accessibility' ? (
          <>
            <Body>Accessibility facts. Availability is not promised.</Body>
            <Muted>{view.status}</Muted>
            {(view.accessibilityFacts || []).map((item) => (
              <Card
                key={item.fact_id}
                title={item.feature_category}
                meta={`${item.fact_summary} · promised: false`}
                onPress={() => run(() => shell.openAccessibilityFact(item.fact_id))}
                accessibilityHint="Open published accessibility fact"
              />
            ))}
            <Field label="Accommodation need" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Open captioned media" onPress={() => run(() => shell.openAccessibleMedia())} />
            <PrimaryButton label="Submit accommodation request" onPress={() => run(() => shell.submitAccommodation())} />
            {view.accommodation?.accommodation_id ? (
              <PrimaryButton
                label="Open accommodation request"
                onPress={() => run(() => shell.openAccommodation(view.accommodation.accommodation_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'accommodation' ? (
          <>
            <Body>Accommodation request. Availability is not promised.</Body>
            <Muted>{view.status}</Muted>
            {view.accommodation?.accommodation_id ? (
              <Card
                title={view.accommodation.status || 'Submitted'}
                meta={`${view.accommodation.need_summary || ''} · promised: false`}
              />
            ) : null}
            {view.accommodation?.accommodation_id ? (
              <PrimaryButton
                label="Reload accommodation"
                onPress={() => run(() => shell.openAccommodation(view.accommodation.accommodation_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Accessibility facts" onPress={() => run(() => shell.openAccessibility())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'accessibility-fact' ? (
          <>
            <Body>Published accessibility fact. Availability is not promised.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedFact?.feature_category || 'Accessibility'}
              meta={`${view.selectedFact?.fact_summary || ''} · promised: false`}
            />
            {view.selectedFact?.fact_id ? (
              <PrimaryButton
                label="Reload accessibility fact"
                onPress={() => run(() => shell.openAccessibilityFact(view.selectedFact.fact_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All facts" onPress={() => run(() => shell.openAccessibility())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'media' ? (
          <>
            <Body>Published captions. This is not a live parish recording.</Body>
            <Muted>{view.status}</Muted>
            {view.accessibleMedia?.title ? (
              <Card
                title={view.accessibleMedia.title}
                meta={`Captions: ${view.accessibleMedia.caption_status} · transcript: ${view.accessibleMedia.transcript_status} · live recording: false`}
              />
            ) : null}
            {view.accessibleMedia?.media_public_id ? (
              <PrimaryButton
                label="Reload captions"
                onPress={() => run(() => shell.openAccessibleMedia(view.accessibleMedia.media_public_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Accessibility facts" onPress={() => run(() => shell.openAccessibility())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'notice' ? (
          <>
            <Body>Queued notice. Safe copy only. No sensitive payload. No live email was sent.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedNotice ? (
              <Card
                title={`${view.selectedNotice.channel} · ${view.selectedNotice.delivery_state}`}
                meta={`${view.selectedNotice.template_code ? `${view.selectedNotice.template_code} · ` : ''}${view.selectedNotice.safe_copy || ''}${view.selectedNotice.created_at == null ? '' : ` · ${view.selectedNotice.created_at}`} · sensitive: ${String(Boolean(view.selectedNotice.sensitive_payload))}`}
              />
            ) : null}
            {view.selectedNotice?.delivery_id ? (
              <PrimaryButton
                label="Reload notice"
                onPress={() => run(() => shell.openNotice(view.selectedNotice.delivery_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedNotice?.delivery_id && view.selectedNotice?.delivery_state !== 'FAILED' ? (
              <PrimaryButton
                label="Label delivery failed"
                onPress={() => run(() => shell.markNoticeFailed(view.selectedNotice.delivery_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selected?.request_id ? (
              <PrimaryButton
                label="Back to notices"
                onPress={() => run(() => shell.openNotices(view.selected.request_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'triage' ? (
          <>
            <Body>Human triage. No aid is promised. This is not 911.</Body>
            <Muted>{view.status}</Muted>
            {view.triage?.triage_request_id ? (
              <Card
                title={view.triage.status || 'Submitted'}
                meta={`${view.triage.need_summary || view.triage.summary || ''} · aid promised: false`}
              />
            ) : null}
            {view.triage?.decision ? (
              <Card
                title={view.triage.decision.status || 'Human decision'}
                meta={view.triage.decision.rationale}
              />
            ) : null}
            {view.referral?.referral_id ? (
              <Card
                title={`Referral ${view.referral.status}`}
                meta={`Aid promised: ${String(Boolean(view.referral.aid_promised))}`}
                onPress={() => run(() => shell.openReferral(view.referral.referral_id))}
                accessibilityHint="Open human referral"
              />
            ) : null}
            <Field label="Need summary" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Submit for human triage" onPress={() => run(() => shell.submitTriage())} />
            {view.triage?.triage_request_id ? (
              <>
                <PrimaryButton
                  label="Reload triage"
                  onPress={() => run(() => shell.reloadTriage(view.triage.triage_request_id))}
                  disabled={view.phase === 'loading'}
                />
                <PrimaryButton label="Record human decision" onPress={() => run(() => shell.decideTriage())} />
              </>
            ) : null}
            {view.triage?.decision ? (
              <PrimaryButton label="Create human referral" onPress={() => run(() => shell.createReferral())} />
            ) : null}
            {view.referral?.referral_id && view.referral.status === 'PENDING_CONSENT' ? (
              <>
                <PrimaryButton label="Approve referral" onPress={() => run(() => shell.approveReferral())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Decline referral" onPress={() => run(() => shell.declineReferral())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Withdraw referral" onPress={() => run(() => shell.withdrawReferral())} disabled={view.phase === 'loading'} />
              </>
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'referral' ? (
          <>
            <Body>Human referral. No aid is promised.</Body>
            <Muted>{view.status}</Muted>
            {view.referral?.referral_id ? (
              <Card
                title={`Referral ${view.referral.status}`}
                meta={`Aid promised: ${String(Boolean(view.referral.aid_promised))} · live email: false`}
              />
            ) : null}
            {view.referral?.referral_id && view.referral.status === 'PENDING_CONSENT' ? (
              <>
                <PrimaryButton label="Approve referral" onPress={() => run(() => shell.approveReferral())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Decline referral" onPress={() => run(() => shell.declineReferral())} disabled={view.phase === 'loading'} />
                <PrimaryButton label="Withdraw referral" onPress={() => run(() => shell.withdrawReferral())} disabled={view.phase === 'loading'} />
              </>
            ) : null}
            {view.referral?.referral_id ? (
              <PrimaryButton
                label="Reload referral"
                onPress={() => run(() => shell.openReferral(view.referral.referral_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Back to triage" onPress={() => setView({...shell.openTriage()})} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'settings' ? (
          <>
            <Body>Privacy and notification preferences. Email stays queued.</Body>
            <Muted>{view.status}</Muted>
            {view.preferences ? (
              <Card
                title={`Channel: ${view.preferences.notification_channel}`}
                meta={`Live email: ${String(Boolean(view.preferences.live_email))} · large text: ${String(Boolean(view.preferences.large_text))} · high contrast: ${String(Boolean(view.preferences.high_contrast))} · reduce motion: ${String(Boolean(view.preferences.reduce_motion))} · requests: ${view.preferences.request_count ?? 0} · not 911`}
              />
            ) : null}
            <PrimaryButton label="Refuse module-admin category policy" onPress={() => run(() => shell.refuseAdminConfig())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Admin category policy" onPress={() => run(() => shell.openAdminConfig())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Save queued notification settings" onPress={() => run(() => shell.saveSettings())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload notification settings" onPress={() => run(() => shell.openSettings())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'admin-schedule' ? (
          <>
            <Body>Scheduler overlay. Availability and conflicts stay empty until a module-admin grant. Full notes stay hidden. Live booking stays refused.</Body>
            <Muted>{view.status}</Muted>
            {(view.adminSchedule?.availability || []).map((item) => (
              <Card
                key={item.slot_id || item.starts_at}
                title={item.starts_at || 'Availability'}
                meta="Full notes: false"
                onPress={() => run(() => shell.openScheduleSlot(item.slot_id))}
                accessibilityHint="Open scheduler slot"
              />
            ))}
            {(view.adminSchedule?.conflicts || []).map((item) => (
              <Card
                key={item.conflict_id || item.starts_at}
                title={item.summary || 'Conflict'}
                meta="Full notes: false"
                onPress={() => run(() => shell.openScheduleConflict(item.conflict_id))}
                accessibilityHint="Open scheduler conflict"
              />
            ))}
            {(view.adminSchedule?.bookings || []).map((item) => (
              <Card
                key={item.booking_id}
                title={item.summary || 'Booking'}
                meta="Live booking: false"
                onPress={() => run(() => shell.openScheduleBooking(item.booking_id))}
                accessibilityHint="Open scheduler booking inspect"
              />
            ))}
            <PrimaryButton label="Inspect scheduler slot" onPress={() => run(() => shell.openScheduleSlot(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect scheduler conflict" onPress={() => run(() => shell.openScheduleConflict(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect scheduler booking" onPress={() => run(() => shell.openScheduleBooking(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload admin schedule" onPress={() => run(() => shell.openAdminSchedule())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse live scheduler booking" onPress={() => run(() => shell.refuseScheduleBook())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Back to minister queue" onPress={() => run(() => shell.openMinisterQueue())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'admin-config' ? (
          <>
            <Body>Category versions and role eligibility stay inactive. Production activation requires a module-administrator grant.</Body>
            <Muted>{view.status}</Muted>
            {(view.adminConfig?.category_versions || []).map((item) => (
              <Card
                key={item.version_id || item.label}
                title={item.label || 'Category version'}
                meta={`production active: ${String(Boolean(item.production_active))}`}
                onPress={() => run(() => shell.openCategoryVersion(item.version_id))}
                accessibilityHint="Open category version"
              />
            ))}
            {(view.adminConfig?.role_eligibility || []).map((item) => (
              <Card
                key={item.eligibility_id || item.role}
                title={item.role || 'Role eligibility'}
                meta={`module admin: ${String(Boolean(item.module_admin_grant))}`}
                onPress={() => run(() => shell.openRoleEligibility(item.eligibility_id))}
                accessibilityHint="Open role eligibility"
              />
            ))}
            <PrimaryButton label="Inspect category version" onPress={() => run(() => shell.openCategoryVersion(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect role eligibility" onPress={() => run(() => shell.openRoleEligibility(''))} disabled={view.phase === 'loading'} />
            <Card
              title="Production versions inactive"
              meta={`module admin: ${String(Boolean(view.adminConfig?.module_admin_grant))} · rollback: ${view.adminConfig?.rollback_reference || 'none'} · live email: false`}
            />
            <PrimaryButton label="Reload admin category policy" onPress={() => run(() => shell.openAdminConfig())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse module-admin category policy" onPress={() => run(() => shell.refuseAdminConfig())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Notification settings" onPress={() => run(() => shell.openSettings())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'routing-item' ? (
          <>
            <Body>Routing proposal. Automatic assignment stays off. Sensitive narrative stays hidden.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedRoutingItem ? (
              <Card
                title={view.selectedRoutingItem.assignment_status || 'PROPOSED'}
                meta={`${view.selectedRoutingItem.summary_preview || ''} · auto-assign: false · narrative hidden · live email: false`}
              />
            ) : null}
            <PrimaryButton label="Routing queue" onPress={() => run(() => shell.openRoutingQueue())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'schedule-slot' ? (
          <>
            <Body>Scheduler slot. Full notes stay hidden. Live booking stays refused.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedScheduleSlot ? (
              <Card
                title={view.selectedScheduleSlot.starts_at || 'Availability'}
                meta="Full notes: false · live booking: false"
              />
            ) : null}
            <PrimaryButton label="Admin schedule" onPress={() => run(() => shell.openAdminSchedule())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'schedule-conflict' ? (
          <>
            <Body>Scheduler conflict. Full notes stay hidden. Live booking stays refused.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedScheduleConflict ? (
              <Card
                title={view.selectedScheduleConflict.summary || 'Conflict'}
                meta="Full notes: false · live booking: false"
              />
            ) : null}
            <PrimaryButton label="Admin schedule" onPress={() => run(() => shell.openAdminSchedule())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'schedule-booking' ? (
          <>
            <Body>Scheduler booking inspect. Live booking stays refused. Full notes stay hidden.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedScheduleBooking ? (
              <Card
                title={view.selectedScheduleBooking.summary || 'Booking'}
                meta="Live booking: false · full notes: false"
              />
            ) : null}
            <PrimaryButton label="Admin schedule" onPress={() => run(() => shell.openAdminSchedule())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'category-version' ? (
          <>
            <Body>Category version. Production stays inactive. Module admin stays ungranted.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedCategoryVersion ? (
              <Card
                title={view.selectedCategoryVersion.label || 'Category version'}
                meta="production active: false · module admin: false · live email: false"
              />
            ) : null}
            <PrimaryButton label="Admin category policy" onPress={() => run(() => shell.openAdminConfig())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        {view.route === 'role-eligibility' ? (
          <>
            <Body>Role eligibility. Module admin stays ungranted. Production stays inactive.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedRoleEligibility ? (
              <Card
                title={view.selectedRoleEligibility.role || 'Role eligibility'}
                meta="module admin: false · production active: false · live email: false"
              />
            ) : null}
            <PrimaryButton label="Admin category policy" onPress={() => run(() => shell.openAdminConfig())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openMine())} />
          </>
        ) : null}

        <WebsiteSurfaceScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Home"
          onBack={() => run(() => shell.openMine())}
        />
        <NativeUxScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Home"
          onBack={() => run(() => shell.openMine())}
        />
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper}
});
