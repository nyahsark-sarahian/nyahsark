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
  Notice,
  PhaseBanner,
  PrimaryButton,
  Screen
} from '../shared/NativeChrome.js';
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

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Screen>
        <Muted>Catholic only · Concept 08 native app</Muted>
        <Heading>Parish assistance</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <PhaseBanner phase={view.phase} emptyLabel="Sign in to request help or open the minister queue." />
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
            <Body>Signed in as {view.session?.display_name}.</Body>
            <Muted>{view.status}</Muted>
            {view.requests.map((item) => (
              <Card
                key={item.request_id}
                title={item.status}
                meta={item.summary}
                onPress={() => run(() => shell.openNotices(item.request_id))}
              />
            ))}
            <PrimaryButton label="Refresh my requests" onPress={() => run(() => shell.openMine())} />
            <PrimaryButton label="New assistance request" onPress={() => setView({...shell.openRequest()})} />
            <PrimaryButton label="Minister queue" onPress={() => run(() => shell.openMinisterQueue())} />
            <PrimaryButton label="Accessibility" onPress={() => run(() => shell.openAccessibility())} />
            <PrimaryButton label="Human triage" onPress={() => setView({...shell.openRequest(), route: 'triage'})} />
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
                meta={category.category_id === view.categoryId ? 'Selected' : 'Tap to select'}
                onPress={() => setView({...shell.setCategoryId(category.category_id)})}
              />
            ))}
            <Field label="Request notes" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Submit request" onPress={() => run(() => shell.submitRequest())} />
            <PrimaryButton label="Submit on behalf of another person" onPress={() => run(() => shell.submitOnBehalf())} />
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
          </>
        ) : null}

        {view.route === 'queue' ? (
          <>
            <Body>Minister queue. Human assignment only.</Body>
            <Muted>{view.status}</Muted>
            {(view.queue.open_requests || []).map((item) => (
              <Card
                key={item.request_id}
                title={item.summary}
                meta={`${item.status} · tap to assign the sandbox priest`}
                onPress={() => run(() => shell.assignOpen(item.request_id))}
              />
            ))}
            {(view.queue.proposed_assignments || []).map((item) => (
              <Card
                key={item.assignment_id}
                title={`${item.responder_role} ${item.state}`}
                meta={`${item.reason} · tap to accept`}
                onPress={() => run(() => shell.acceptAssignment(item.assignment_id))}
              />
            ))}
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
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
                meta={item.safe_copy}
              />
            ))}
            {(view.selected?.status_events || []).map((item) => (
              <Card
                key={item.event_id}
                title={`${item.from_status} → ${item.to_status}`}
                meta={item.note}
              />
            ))}
            {(view.selected?.appointments || []).map((item) => (
              <Card
                key={item.appointment_id}
                title={`${item.state} · ${item.contact_mode}`}
                meta="Tap to confirm if proposed"
                onPress={item.state === 'PROPOSED'
                  ? () => run(() => shell.confirmAppointment(item.appointment_id, view.selected.request_id))
                  : undefined}
              />
            ))}
            {accepted && !(view.selected?.appointments || []).length ? (
              <PrimaryButton
                label="Propose in-person appointment"
                onPress={() => run(() => shell.proposeAppointment(view.selected.request_id, accepted.assignment_id))}
              />
            ) : null}
            {accepted ? (
              <PrimaryButton
                label="Propose phone appointment"
                onPress={() => run(() => shell.proposeAppointment(
                  view.selected.request_id,
                  accepted.assignment_id,
                  'PHONE',
                  1_900_020_000,
                  1_900_023_600
                ))}
              />
            ) : null}
            {view.selected?.status_events?.some((item) => item.to_status === 'ASSIGNED') ? null : view.selected?.request_id ? (
              <PrimaryButton
                label="Cancel this request"
                onPress={() => run(() => shell.cancelRequest(view.selected.request_id))}
              />
            ) : null}
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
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
              />
            ))}
            <Field label="Accommodation need" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Open captioned media" onPress={() => run(() => shell.openAccessibleMedia())} />
            {view.accessibleMedia?.title ? (
              <Card
                title={view.accessibleMedia.title}
                meta={`Captions: ${view.accessibleMedia.caption_status} · transcript: ${view.accessibleMedia.transcript_status}`}
              />
            ) : null}
            <PrimaryButton label="Submit accommodation request" onPress={() => run(() => shell.submitAccommodation())} />
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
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
              />
            ) : null}
            <Field label="Need summary" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Submit for human triage" onPress={() => run(() => shell.submitTriage())} />
            {view.triage?.triage_request_id ? (
              <PrimaryButton label="Record human decision" onPress={() => run(() => shell.decideTriage())} />
            ) : null}
            {view.triage?.decision ? (
              <PrimaryButton label="Create human referral" onPress={() => run(() => shell.createReferral())} />
            ) : null}
            {view.referral?.referral_id && view.referral.status === 'PENDING_CONSENT' ? (
              <>
                <PrimaryButton label="Approve referral" onPress={() => run(() => shell.approveReferral())} />
                <PrimaryButton label="Decline referral" onPress={() => run(() => shell.declineReferral())} />
                <PrimaryButton label="Withdraw referral" onPress={() => run(() => shell.withdrawReferral())} />
              </>
            ) : null}
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
          </>
        ) : null}
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper}
});
