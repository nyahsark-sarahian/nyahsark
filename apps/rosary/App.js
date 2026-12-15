import {StatusBar} from 'expo-status-bar';
import {useMemo, useState} from 'react';
import {Platform, Pressable, SafeAreaView, StyleSheet, Text} from 'react-native';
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
import {createRosaryApi} from './src/client.mjs';
import {createRosaryShell} from './src/shell.mjs';

export default function App() {
  const session = useMemo(() => createLocalSession({appId: 'rosary', storage: memoryStorage()}), []);
  const client = useMemo(() => createRosaryApi({
    baseUrl: resolveApiBase({
      env: typeof process !== 'undefined' ? process.env : {},
      platform: Platform.OS
    }),
    getSubject: () => session.getSession()?.subject
  }), [session]);
  const shell = useMemo(() => createRosaryShell({session, client}), [session, client]);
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
        <Muted>Catholic only · Concept 02 native app</Muted>
        <Heading>Sarahian Rosary</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <NativeUxBanners nativeUx={view.nativeUx} />
        <PhaseBanner phase={view.phase} emptyLabel={view.emptyLabel} />
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Member prayer uses the existing Rosary Worker tables. This does not pair hardware.</Body>
            <Field label="Display name" value={view.displayName} onChangeText={(value) => setView({...shell.setDisplayName(value)})} />
            <PrimaryButton label="Start local session" onPress={() => run(() => shell.signIn())} />
          </>
        ) : null}

        {view.route === 'home' ? (
          <>
            <Body>Signed in as {view.session?.display_name}.</Body>
            <Muted>{view.status}</Muted>
            {view.account?.account_id ? (
              <Card
                title={view.account.display_name || view.session?.display_name}
                meta="Hardware pairing: unavailable"
                onPress={() => run(() => shell.openAccount(view.account.account_id))}
                accessibilityHint="Open prayer account"
              />
            ) : null}
            {view.prayer?.session_id ? (
              <Card
                title={view.prayer.status === 'COMPLETED' ? 'Last prayer completed' : `${view.mystery} prayer`}
                meta={`Bead ${view.bead} of ${view.totalBeads}${view.beadGuide?.prayerName ? ` · ${view.beadGuide.prayerName}` : ''} · hardware: false`}
                onPress={view.canResume
                  ? () => setView({...shell.resumePray()})
                  : () => run(() => shell.reloadPray(view.prayer.session_id))}
                accessibilityHint={view.canResume ? 'Resume the prayer in progress' : 'Open the completed prayer session'}
              />
            ) : null}
            {(view.devices || []).map((item) => (
              <Card
                key={item.device_id}
                title={item.display_name || item.public_label || item.device_id}
                meta={`Paired: ${String(Boolean(item.paired))}${item.model_code ? ` · ${item.model_code}` : ''} · hardware claims: refused`}
                onPress={() => run(() => shell.openDevice(item.device_id))}
                accessibilityHint="Open recorded lighting-off device"
              />
            ))}
            {(view.capabilities || []).map((item) => (
              <Card
                key={item.capability_id}
                title={item.display_name || item.model_code}
                meta={`${item.model_code || ''} · Pairing: ${String(Boolean(item.pairing_supported))} · lighting: ${String(Boolean(item.lighting_supported))} · offline prayer: ${String(Boolean(item.offline_prayer_supported))} · illuminated: ${String(Boolean(item.illuminated))}`}
                onPress={() => run(() => shell.openCapability(item.capability_id))}
                accessibilityHint="Open recorded capability"
              />
            ))}
            {view.reminders ? (
              <Card
                title={view.reminders.enabled ? 'Reminder enabled' : 'Reminder delivery off'}
                meta={`Channel: ${view.reminders.channel || 'NONE'} · cadence ${view.reminders.cadence || 'CUSTOM_OFF'}${view.reminders.local_hour == null ? '' : ` · hour ${view.reminders.local_hour}`}${view.reminders.timezone ? ` · ${view.reminders.timezone}` : ''}${view.reminders.quiet_hours_start == null ? '' : ` · quiet hours ${view.reminders.quiet_hours_start}–${view.reminders.quiet_hours_end}`} · guaranteed: false`}
                onPress={view.reminders.preference_id
                  ? () => run(() => shell.openReminder(view.reminders.preference_id))
                  : () => run(() => shell.openReminders())}
                accessibilityHint="Open recorded reminder preference"
              />
            ) : null}
            {(view.groups || []).map((group) => (
              <Card
                key={group.group_id}
                title={group.display_name}
                meta={`${group.group_kind} · ${group.role} · hardware: false`}
                onPress={() => run(() => shell.openGroup(group.group_id))}
                accessibilityHint="Open prayer group"
              />
            ))}
            {(view.openGroups || []).filter((group) => !(view.groups || []).some((mine) => mine.group_id === group.group_id)).map((group) => (
              <Card
                key={group.group_id}
                title={group.display_name}
                meta={`${group.group_kind || 'PARISH'} · tap to join`}
                onPress={() => run(() => shell.joinOpenGroup(group.group_id))}
                accessibilityHint="Join parish prayer group"
              />
            ))}
            {(view.liveSessions || []).map((item) => (
              <Card
                key={item.session_id}
                title={item.title}
                meta={`${item.mystery_set} · ${item.status || 'SCHEDULED'} · starts ${item.starts_at} · ${item.participant_count} joined · ${(view.joinedLiveIds || []).includes(item.session_id) ? 'joined' : 'not joined'} · tap to open · individuals not listed`}
                onPress={() => run(() => shell.openLiveSession(item.session_id))}
                accessibilityHint="Open coordinated prayer"
              />
            ))}
            {view.mysteries.map((name) => (
              <Card
                key={name}
                title={name}
                meta={name === view.mystery ? 'Selected mystery' : 'Tap to select'}
                onPress={() => setView({...shell.selectMystery(name)})}
                accessibilityHint="Select mystery"
              />
            ))}
            {view.canResume ? (
              <PrimaryButton label="Resume prayer" onPress={() => setView({...shell.resumePray()})} />
            ) : null}
            <PrimaryButton label="Start prayer session" onPress={() => run(() => shell.startPray())} />
            <PrimaryButton label="Prayer groups" onPress={() => run(() => shell.openGroups())} />
            <PrimaryButton label="Coordinated prayer" onPress={() => run(() => shell.openLiveSessions())} />
            <PrimaryButton label="Reminders" onPress={() => run(() => shell.openReminders())} />
            <PrimaryButton label="Reload account" onPress={() => run(() => shell.refreshAccount())} />
            <PrimaryButton label="Supported matrix" onPress={() => run(() => shell.openCapabilities())} />
            <PrimaryButton label="Devices" onPress={() => run(() => shell.openDevices())} />
            <PrimaryButton label="Memorial handoff" onPress={() => run(() => shell.openMemorials())} />
            <PrimaryButton label="Account settings" onPress={() => run(() => shell.openSettings())} />
            <PrimaryButton label="Admin rosary" onPress={() => run(() => shell.openRosaryAdmin())} />
            <PrimaryButton label="Phone light preview" onPress={() => setView({...shell.openPhonePreview()})} />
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

        {view.route === 'account' ? (
          <>
            <Body>Member prayer account. Hardware pairing is unavailable.</Body>
            <Muted>{view.status}</Muted>
            {view.account ? (
              <Card
                title={view.account.display_name}
                meta={`Faith: ${view.account.faith_scope || 'CATHOLIC'} · hardware: false`}
              />
            ) : null}
            {view.account?.account_id ? (
              <PrimaryButton
                label="Reload prayer account"
                onPress={() => run(() => shell.openAccount(view.account.account_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'pray' ? (
          <>
            <Body>
              {view.prayerComplete
                ? `${view.mystery} mysteries completed.`
                : `${view.mystery}: ${view.beadGuide?.mysteryTitle || view.mystery}`}
            </Body>
            <Muted>
              {view.prayerComplete
                ? 'Hardware stays off. Nothing was emailed.'
                : `${view.beadGuide?.decadeName || 'Introduction'} · ${view.beadGuide?.prayerName || 'Sign of the Cross'} · bead ${view.bead} of ${view.totalBeads}`}
            </Muted>
            <Muted>Illuminated beads: no. Hardware: unavailable. Offline checkpoint: {view.offlineCheckpoint ? 'yes' : 'no'}.</Muted>
            {view.prayerComplete ? view.mysteries.map((name) => (
              <Card
                key={name}
                title={name}
                meta={name === view.mystery ? 'Selected mystery' : 'Tap to select next mystery'}
                onPress={() => setView({...shell.selectMystery(name)})}
                accessibilityHint="Select next mystery"
              />
            )) : null}
            <PrimaryButton
              label="Advance bead"
              onPress={() => run(() => shell.advanceBead())}
              disabled={view.phase === 'loading' || !view.canAdvance}
            />
            <PrimaryButton
              label="Complete session"
              onPress={() => run(() => shell.completePray())}
              disabled={view.phase === 'loading' || !view.canComplete}
            />
            {view.prayerComplete ? (
              <PrimaryButton label="Pray again" onPress={() => run(() => shell.startPray())} disabled={view.phase === 'loading'} />
            ) : null}
            {view.prayer?.session_id ? (
              <PrimaryButton
                label="Reload session"
                onPress={() => run(() => shell.reloadPray(view.prayer.session_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.prayer?.session_id && !view.prayerComplete ? (
              <PrimaryButton
                label="Save offline checkpoint"
                onPress={() => setView({...shell.checkpointOffline()})}
              />
            ) : null}
            {view.prayer?.session_id && view.offlineCheckpoint ? (
              <PrimaryButton
                label="Reconcile offline checkpoint"
                onPress={() => run(() => shell.reconcileOffline())}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshAccount())} />
          </>
        ) : null}

        {view.route === 'groups' ? (
          <>
            <Body>Private prayer groups</Body>
            <Muted>{view.status}</Muted>
            {view.groups.map((group) => (
              <Card
                key={group.group_id}
                title={group.display_name}
                meta={`${group.group_kind} · ${group.role} · hardware: false`}
                onPress={() => run(() => shell.openGroup(group.group_id))}
                accessibilityHint="Open prayer group"
              />
            ))}
            {(view.openGroups || []).filter((group) => !(view.groups || []).some((mine) => mine.group_id === group.group_id)).map((group) => (
              <Card
                key={group.group_id}
                title={group.display_name}
                meta={`${group.group_kind || 'PARISH'} · tap to join`}
                onPress={() => run(() => shell.joinOpenGroup(group.group_id))}
                accessibilityHint="Join parish prayer group"
              />
            ))}
            <Field label="Group name" value={view.groupName} onChangeText={(value) => setView({...shell.setGroupName(value)})} />
            <PrimaryButton label="Create private group" onPress={() => run(() => shell.createGroup())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Create organization group" onPress={() => run(() => shell.createOrganizationGroup())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Create parish group" onPress={() => run(() => shell.createParishGroup())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'group-invite' ? (
          <>
            <Body>In-app group invite. No live email. Hardware stays unavailable.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedGroupInvite ? (
              <Card
                title={view.selectedGroupInvite.invited_label || 'Invite'}
                meta={`${view.selectedGroupInvite.status || 'IN_APP_QUEUED'} · live email: false · hardware: false`}
              />
            ) : null}
            <PrimaryButton label="Prayer group" onPress={() => run(() => shell.openGroup(view.selectedGroup?.group_id))} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'group' ? (
          <>
            <Body>{view.selectedGroup?.display_name || 'Prayer group'}</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.selectedGroup?.display_name || 'Prayer group'}
              meta={`${view.selectedGroup?.group_kind || 'PRIVATE'}${view.selectedGroup?.role ? ` · ${view.selectedGroup.role}` : ''}${view.selectedGroup?.membership_status ? ` · ${view.selectedGroup.membership_status}` : ''} · hardware: false`}
            />
            {view.selectedGroup?.group_id ? (
              <PrimaryButton
                label="Reload group"
                onPress={() => run(() => shell.openGroup(view.selectedGroup.group_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedGroup?.group_id && view.selectedGroup?.membership_status !== 'ACTIVE' && !(view.groups || []).some((item) => item.group_id === view.selectedGroup.group_id) ? (
              <PrimaryButton
                label="Join this group"
                onPress={() => run(() => shell.joinOpenGroup(view.selectedGroup.group_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedGroup?.group_id && view.selectedGroup?.membership_status === 'ACTIVE' ? (
              <PrimaryButton
                label="Leave this prayer group"
                onPress={() => run(() => shell.leaveGroup(view.selectedGroup.group_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedGroup?.group_id && view.selectedGroup?.membership_status === 'ACTIVE' ? (
              <PrimaryButton
                label="Queue in-app group invite"
                onPress={() => run(() => shell.inviteToGroup(view.selectedGroup.group_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {(view.groupInvites || []).map((item) => (
              <Card
                key={item.invite_id}
                title={item.invited_label}
                meta={`${item.status} · live email: false`}
                onPress={() => run(() => shell.openGroupInvite(item.invite_id))}
                accessibilityHint="Open in-app group invite"
              />
            ))}
            {(view.groupInvites || []).some((item) => item.status === 'IN_APP_QUEUED') ? (
              <>
                <PrimaryButton
                  label="Accept in-app invite"
                  onPress={() => run(() => shell.acceptGroupInvite(view.selectedGroup.group_id))}
                  disabled={view.phase === 'loading'}
                />
                <PrimaryButton
                  label="Decline in-app invite"
                  onPress={() => run(() => shell.declineGroupInvite(view.selectedGroup.group_id))}
                  disabled={view.phase === 'loading'}
                />
              </>
            ) : null}
            <PrimaryButton label="All groups" onPress={() => run(() => shell.openGroups())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'reminders' ? (
          <>
            <Body>Reminder delivery stays off.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={view.reminders?.enabled ? 'Enabled' : 'Delivery off'}
              meta={`Channel: ${view.reminders?.channel || 'NONE'} · cadence ${view.reminders?.cadence || 'CUSTOM_OFF'}${view.reminders?.local_hour == null ? '' : ` · hour ${view.reminders.local_hour}`}${view.reminders?.timezone ? ` · ${view.reminders.timezone}` : ''}${view.reminders?.quiet_hours_start == null ? '' : ` · quiet hours ${view.reminders.quiet_hours_start}–${view.reminders.quiet_hours_end}`} · guaranteed: false`}
              onPress={view.reminders?.preference_id
                ? () => run(() => shell.openReminder(view.reminders.preference_id))
                : undefined}
              accessibilityHint="Open recorded reminder preference"
            />
            {(view.reminderCadences || ['CUSTOM_OFF', 'DAILY', 'WEEKLY']).map((name) => (
              <Card
                key={name}
                title={name}
                meta={name === view.reminderCadence ? 'Selected reminder cadence' : 'Tap to select reminder cadence'}
                onPress={() => setView({...shell.selectReminderCadence(name)})}
                accessibilityHint="Select in-app reminder cadence"
              />
            ))}
            <PrimaryButton label="Save delivery-off preferences" onPress={() => run(() => shell.saveRemindersOff())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Save weekly reminder schedule" onPress={() => run(() => shell.saveWeeklyReminders())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Save quiet hours" onPress={() => run(() => shell.saveQuietHours())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'reminder' ? (
          <>
            <Body>Reminder preference. Delivery stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.reminders ? (
              <Card
                title={view.reminders.enabled ? 'Enabled' : 'Delivery off'}
                meta={`Channel: ${view.reminders.channel || 'NONE'} · cadence ${view.reminders.cadence || 'CUSTOM_OFF'}${view.reminders.local_hour == null ? '' : ` · hour ${view.reminders.local_hour}`}${view.reminders.timezone ? ` · ${view.reminders.timezone}` : ''}${view.reminders.quiet_hours_start == null ? '' : ` · quiet hours ${view.reminders.quiet_hours_start}–${view.reminders.quiet_hours_end}`} · guaranteed: false`}
              />
            ) : null}
            {view.reminders?.preference_id ? (
              <PrimaryButton
                label="Reload reminder"
                onPress={() => run(() => shell.openReminder(view.reminders.preference_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Reminder preferences" onPress={() => run(() => shell.openReminders())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'live' ? (
          <>
            <Body>Coordinated prayer. Worldwide counts only. Crucifix counts unavailable.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title={`Worldwide count ${view.worldwideParticipantCount || 0}`}
              meta="Coarse totals only. Individuals are not listed. Crucifix counts: unavailable"
            />
            {(view.liveSessions || []).map((item) => (
              <Card
                key={item.session_id}
                title={item.title}
                meta={`${item.mystery_set} · ${item.status || 'SCHEDULED'} · starts ${item.starts_at} · ${item.participant_count} joined · ${(view.joinedLiveIds || []).includes(item.session_id) ? 'joined' : 'not joined'} · tap to open · individuals not listed`}
                onPress={() => run(() => shell.openLiveSession(item.session_id))}
                accessibilityHint="Open coordinated prayer"
              />
            ))}
            <PrimaryButton label="Create coordinated prayer" onPress={() => run(() => shell.createLiveSession())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'live-session' ? (
          <>
            <Body>Coordinated prayer. Counts only. Individuals are not listed.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedLiveSession ? (
              <Card
                title={view.selectedLiveSession.title}
                meta={`${view.selectedLiveSession.mystery_set} · ${view.selectedLiveSession.status || 'SCHEDULED'} · starts ${view.selectedLiveSession.starts_at} · ${view.selectedLiveSession.participation_status || 'NONE'} · ${view.selectedLiveSession.participant_count} joined · individuals not listed · hardware: false`}
              />
            ) : null}
            {view.selectedLiveSession?.session_id && !(view.joinedLiveIds || []).includes(view.selectedLiveSession.session_id) ? (
              <PrimaryButton
                label="Join coordinated prayer"
                onPress={() => run(() => shell.joinLiveSession(view.selectedLiveSession.session_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedLiveSession?.session_id && (view.joinedLiveIds || []).includes(view.selectedLiveSession.session_id) ? (
              <PrimaryButton
                label="Leave coordinated prayer"
                onPress={() => run(() => shell.leaveLiveSession(view.selectedLiveSession.session_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedLiveSession?.session_id ? (
              <PrimaryButton
                label="Reload coordinated prayer"
                onPress={() => run(() => shell.openLiveSession(view.selectedLiveSession.session_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All coordinated prayer" onPress={() => run(() => shell.openLiveSessions())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'devices' ? (
          <>
            <Body>{view.status}</Body>
            <Muted>Lighting: unavailable. Crucifix counts: unavailable. Illuminated beads: no.</Muted>
            {(view.capabilities || []).map((item) => (
              <Card
                key={item.capability_id}
                title={item.display_name || item.model_code}
                meta={`${item.model_code || ''} · Pairing: ${String(Boolean(item.pairing_supported))} · lighting: ${String(Boolean(item.lighting_supported))} · offline prayer: ${String(Boolean(item.offline_prayer_supported))} · illuminated: ${String(Boolean(item.illuminated))}`}
                onPress={() => run(() => shell.openCapability(item.capability_id))}
                accessibilityHint="Open recorded capability"
              />
            ))}
            {(view.devices || []).map((item) => (
              <Card
                key={item.device_id}
                title={item.display_name || item.public_label || item.device_id}
                meta={`Paired: ${String(Boolean(item.paired))}${item.model_code ? ` · ${item.model_code}` : ''} · hardware claims: refused`}
                onPress={() => run(() => shell.openDevice(item.device_id))}
                accessibilityHint="Open recorded lighting-off device"
              />
            ))}
            <PrimaryButton label="Record lighting-off device" onPress={() => run(() => shell.pairDevice())} />
            <PrimaryButton label="Refuse lighted hardware" onPress={() => run(() => shell.refuseLightingPair())} />
            <PrimaryButton label="Supported matrix" onPress={() => run(() => shell.openCapabilities())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'capabilities' ? (
          <>
            <Body>Supported hardware matrix. Lighting stays unavailable.</Body>
            <Muted>{view.status}</Muted>
            {(view.capabilities || []).map((item) => (
              <Card
                key={item.capability_id}
                title={item.display_name || item.model_code}
                meta={`${item.model_code || ''} · Pairing: ${String(Boolean(item.pairing_supported))} · lighting: ${String(Boolean(item.lighting_supported))} · offline prayer: ${String(Boolean(item.offline_prayer_supported))} · illuminated: ${String(Boolean(item.illuminated))}`}
                onPress={() => run(() => shell.openCapability(item.capability_id))}
                accessibilityHint="Open recorded capability"
              />
            ))}
            <PrimaryButton label="Devices" onPress={() => run(() => shell.openDevices())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'capability' ? (
          <>
            <Body>Supported capability. Lighting stays unavailable.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedCapability ? (
              <Card
                title={view.selectedCapability.display_name || view.selectedCapability.model_code}
                meta={`${view.selectedCapability.model_code || ''} · Pairing: ${String(Boolean(view.selectedCapability.pairing_supported))} · lighting: ${String(Boolean(view.selectedCapability.lighting_supported))} · offline prayer: ${String(Boolean(view.selectedCapability.offline_prayer_supported))} · illuminated: ${String(Boolean(view.selectedCapability.illuminated))} · hardware: false`}
              />
            ) : null}
            {view.selectedCapability?.capability_id ? (
              <PrimaryButton
                label="Reload capability"
                onPress={() => run(() => shell.openCapability(view.selectedCapability.capability_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Supported matrix" onPress={() => run(() => shell.openCapabilities())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'device-notice' ? (
          <>
            <Body>Queued maintenance notice. No live email. Hardware stays unavailable.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedDeviceNotice ? (
              <Card
                title={`${view.selectedDeviceNotice.kind || 'MAINTENANCE'} notice`}
                meta={`${view.selectedDeviceNotice.channel || 'IN_APP_QUEUED'} · ${view.selectedDeviceNotice.status || 'QUEUED'} · live email: false · hardware: false`}
              />
            ) : null}
            <PrimaryButton label="Recorded device" onPress={() => run(() => shell.openDevice(view.selectedDevice?.device_id))} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'device' ? (
          <>
            <Body>Recorded lighting-off device. Hardware claims stay refused.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedDevice ? (
              <Card
                title={view.selectedDevice.display_name || view.selectedDevice.public_label || view.selectedDevice.device_id}
                meta={`Status: ${view.selectedDevice.connection_status || 'UNKNOWN'}${view.selectedDevice.model_code ? ` · ${view.selectedDevice.model_code}` : ''} · paired: ${String(Boolean(view.selectedDevice.paired))} · lighting: false · hardware claims: refused`}
              />
            ) : null}
            {(view.deviceNotices || []).map((item) => (
              <Card
                key={item.notice_id}
                title={`${item.kind || 'MAINTENANCE'} notice`}
                meta={`${item.channel || 'IN_APP_QUEUED'} · ${item.status || 'QUEUED'} · live email: false`}
                onPress={() => run(() => shell.openDeviceNotice(item.notice_id))}
                accessibilityHint="Open queued maintenance notice"
              />
            ))}
            {view.selectedDevice?.device_id ? (
              <PrimaryButton
                label="Reload device"
                onPress={() => run(() => shell.openDevice(view.selectedDevice.device_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedDevice?.device_id ? (
              <PrimaryButton
                label="Recorded diagnostic"
                onPress={() => run(() => shell.openDeviceDiagnostic(view.selectedDevice.device_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedDevice?.device_id && view.selectedDevice?.connection_status !== 'DISCONNECTED' ? (
              <PrimaryButton
                label="Disconnect device"
                onPress={() => run(() => shell.disconnectDevice(view.selectedDevice.device_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedDevice?.device_id ? (
              <PrimaryButton
                label="Refuse hardware claim-proof"
                onPress={() => run(() => shell.refuseClaimProof(view.selectedDevice.device_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            {view.selectedDevice?.device_id ? (
              <PrimaryButton
                label="Refuse lighting command"
                onPress={() => run(() => shell.requestLighting(view.selectedDevice.device_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All devices" onPress={() => run(() => shell.openDevices())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'memorials' ? (
          <>
            <Body>Uncharged Offertory memorial handoff. No payment is attempted.</Body>
            <Muted>{view.status}</Muted>
            {(view.memorials || []).map((item) => (
              <Card
                key={item.memorial_id || item.intent_id}
                title={item.donor_reference || item.memorial_id}
                meta={`${(Number(item.amount_cents || 0) / 100).toFixed(2)} ${item.currency_code || 'USD'} · charged: false`}
                onPress={() => run(() => shell.openMemorial(item.memorial_id || item.intent_id))}
                accessibilityHint="Open memorial handoff"
              />
            ))}
            <PrimaryButton label="Record uncharged memorial handoff" onPress={() => run(() => shell.submitMemorial())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload memorials" onPress={() => run(() => shell.openMemorials())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'memorial' ? (
          <>
            <Body>Uncharged Offertory memorial handoff. Dedication stays private.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedMemorial ? (
              <Card
                title={view.selectedMemorial.donor_reference || view.selectedMemorial.memorial_id}
                meta={`${(Number(view.selectedMemorial.amount_cents || 0) / 100).toFixed(2)} ${view.selectedMemorial.currency_code || 'USD'} · dedication: ${view.selectedMemorial.dedication_visibility || 'PRIVATE'} · charged: ${String(Boolean(view.selectedMemorial.charged))} · handoff: true`}
              />
            ) : null}
            {view.selectedMemorial?.memorial_id || view.selectedMemorial?.intent_id ? (
              <PrimaryButton
                label="Reload memorial handoff"
                onPress={() => run(() => shell.openMemorial(view.selectedMemorial.memorial_id || view.selectedMemorial.intent_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="All memorials" onPress={() => run(() => shell.openMemorials())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'settings' ? (
          <>
            <Body>Language and reminder preferences. Delivery stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.settings ? (
              <Card
                title={`Language: ${view.settings.preferred_language || 'en'}`}
                meta={`Channel: ${view.settings.reminders?.channel || 'NONE'} · large text: ${String(Boolean(view.settings.large_text))} · high contrast: ${String(Boolean(view.settings.high_contrast))} · reduce motion: ${String(Boolean(view.settings.reduce_motion))} · live email: false · Hebrew/Yiddish approved: false`}
              />
            ) : null}
            <PrimaryButton label="Refuse memorial checkout" onPress={() => run(() => shell.refuseMemorialCheckout())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse organization finance" onPress={() => run(() => shell.refuseOrganizationFinance())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Admin rosary" onPress={() => run(() => shell.openRosaryAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Save delivery-off settings" onPress={() => run(() => shell.saveSettings())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload account settings" onPress={() => run(() => shell.openSettings())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'admin-rosary' ? (
          <>
            <Body>Rosary admin overlay. Capability registry, content, and audit stay empty until a separate owner grant. Hardware stays unavailable.</Body>
            <Muted>{view.status}</Muted>
            <Card
              title="Owner grant ungranted"
              meta={`capabilities: ${view.adminRosary?.capabilities?.length || 0} · content: ${view.adminRosary?.content?.length || 0} · audit: ${view.adminRosary?.audit?.length || 0} · hardware: false · live email: false`}
            />
            {(view.adminRosary?.capabilities || []).map((item) => (
              <Card
                key={item.capability_id}
                title={item.label || 'Capability'}
                meta="hardware: false"
                onPress={() => run(() => shell.openAdminCapability(item.capability_id))}
                accessibilityHint="Open capability row"
              />
            ))}
            {(view.adminRosary?.content || []).map((item) => (
              <Card
                key={item.content_id}
                title={item.label || 'Content'}
                meta="hardware: false"
                onPress={() => run(() => shell.openAdminContent(item.content_id))}
                accessibilityHint="Open content row"
              />
            ))}
            {(view.adminRosary?.audit || []).map((item) => (
              <Card
                key={item.audit_id}
                title={item.label || 'Audit'}
                meta="hardware: false"
                onPress={() => run(() => shell.openAdminAudit(item.audit_id))}
                accessibilityHint="Open audit row"
              />
            ))}
            <PrimaryButton label="Inspect capability" onPress={() => run(() => shell.openAdminCapability(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect content" onPress={() => run(() => shell.openAdminContent(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Inspect audit" onPress={() => run(() => shell.openAdminAudit(''))} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Reload admin rosary" onPress={() => run(() => shell.openRosaryAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Refuse rosary module-admin grant" onPress={() => run(() => shell.refuseRosaryAdmin())} disabled={view.phase === 'loading'} />
            <PrimaryButton label="Account settings" onPress={() => run(() => shell.openSettings())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'admin-capability' ? (
          <>
            <Body>Capability row. Hardware stays unavailable. Live email stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAdminCapability ? (
              <Card title={view.selectedAdminCapability.label || 'Capability'} meta="hardware: false · live email: false" />
            ) : null}
            <PrimaryButton label="Admin rosary" onPress={() => run(() => shell.openRosaryAdmin())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'admin-content' ? (
          <>
            <Body>Content row. Hardware stays unavailable. Live email stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAdminContent ? (
              <Card title={view.selectedAdminContent.label || 'Content'} meta="hardware: false · live email: false" />
            ) : null}
            <PrimaryButton label="Admin rosary" onPress={() => run(() => shell.openRosaryAdmin())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'admin-audit' ? (
          <>
            <Body>Audit row. Hardware stays unavailable. Live email stays off.</Body>
            <Muted>{view.status}</Muted>
            {view.selectedAdminAudit ? (
              <Card title={view.selectedAdminAudit.label || 'Audit'} meta="hardware: false · live email: false" />
            ) : null}
            <PrimaryButton label="Admin rosary" onPress={() => run(() => shell.openRosaryAdmin())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        {view.route === 'phone-preview' ? (
          <>
            <Body>PHONE PREVIEW ONLY. No licensed audio bundled.</Body>
            <Muted>
              hardwareCommandAvailable: {String(Boolean(view.phonePreview?.capabilities?.hardwareCommandAvailable))}
              · Light response to music: {String(Boolean(view.phonePreview?.capabilities?.lightResponseToMusicAvailable))}
            </Muted>
            <Muted>{view.status}</Muted>
            {(view.phonePreview?.presets || []).map((preset) => (
              <Card
                key={preset.id}
                title={preset.label}
                meta={preset.id === view.phonePreview?.presetId ? 'Selected local preview' : 'Tap to select phone-only preview'}
                onPress={() => setView({...shell.setPhonePreviewDraft('presetId', preset.id)})}
                accessibilityHint="Select phone-only light preview"
              />
            ))}
            <Pressable
              accessibilityRole="adjustable"
              accessibilityLabel="Preview brightness"
              accessibilityValue={{text: `${view.phonePreview?.brightness ?? 40} percent`}}
              onPress={() => setView({
                ...shell.setPhonePreviewDraft(
                  'brightness',
                  Math.min(100, (view.phonePreview?.brightness ?? 40) + 10)
                )
              })}
              style={styles.adjust}
            >
              <Text allowFontScaling style={styles.adjustText}>
                Brightness {view.phonePreview?.brightness ?? 40} percent
              </Text>
            </Pressable>
            <PrimaryButton
              label="Save phone-only preview"
              onPress={() => setView({...shell.savePhonePreview()})}
            />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshDashboard())} />
          </>
        ) : null}

        <WebsiteSurfaceScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Home"
          onBack={() => run(() => shell.refreshDashboard())}
        />
        <NativeUxScreens
          view={view}
          run={run}
          shell={shell}
          backLabel="Home"
          onBack={() => run(() => shell.refreshDashboard())}
        />
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper},
  adjust: {
    minHeight: theme.minTarget,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.surface
  },
  adjustText: {color: theme.ink, fontSize: 16}
});
