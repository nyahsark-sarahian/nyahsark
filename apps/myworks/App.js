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
import {createMyWorksApi} from './src/client.mjs';
import {createMyWorksShell} from './src/shell.mjs';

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

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Screen>
        <Muted>Catholic only · Concept 03 native app</Muted>
        <Heading>MyWorks</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <PhaseBanner phase={view.phase} emptyLabel={view.emptyLabel} />
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Lay Catholic profile. Priest routing is human. This is not dispatch.</Body>
            <Field label="Display name" value={view.displayName} onChangeText={(value) => setView({...shell.setDisplayName(value)})} />
            <PrimaryButton label="Create lay profile" onPress={() => run(() => shell.signIn())} />
          </>
        ) : null}

        {view.route === 'home' ? (
          <>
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
                meta={`${item.status} · dispatch: false · ${item.summary}`}
                onPress={() => run(() => shell.openRequestDetail(item.request_id))}
                accessibilityHint="Open pastoral request"
              />
            ))}
            <PrimaryButton label="My requests" onPress={() => run(() => shell.openMyRequests())} />
            <PrimaryButton label="Churches" onPress={() => run(() => shell.openChurches())} />
            <PrimaryButton label="Testimonies" onPress={() => run(() => shell.openTestimonies())} />
            <PrimaryButton label="Request priest assistance" onPress={() => setView({...shell.openRequest()})} />
            <PrimaryButton label="Priest human queue" onPress={() => run(() => shell.openPriestQueue())} />
            <PrimaryButton label="Prayer intentions" onPress={() => run(() => shell.openIntentions())} />
            <PrimaryButton label="Mercy opportunities" onPress={() => run(() => shell.openOpportunities())} />
            <PrimaryButton label="Reload profile" onPress={() => run(() => shell.refreshProfile())} />
            <PrimaryButton label="Learn" onPress={() => run(() => shell.openLearn())} />
            <PrimaryButton label="Parish events" onPress={() => run(() => shell.openEvents())} />
            <PrimaryButton label="Charity programs" onPress={() => run(() => shell.openDonate())} />
            <PrimaryButton label="Account settings" onPress={() => run(() => shell.openSettings())} />
            <PrimaryButton label="Sign out" onPress={() => setView({...shell.signOut()})} />
          </>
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
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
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
                meta={`${church.city}, ${church.region} · ${church.source_label}`}
                onPress={() => run(() => shell.openChurch(church.public_slug))}
                accessibilityHint="Open participating church"
              />
            ))}
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'church' ? (
          <>
            <Body>{view.selectedChurch?.display_name}</Body>
            <Muted>{view.status}</Muted>
            <Card title={view.selectedChurch?.city} meta={view.selectedChurch?.source_label} />
            {view.selectedChurch?.public_slug ? (
              <PrimaryButton
                label="Reload church"
                onPress={() => run(() => shell.openChurch(view.selectedChurch.public_slug))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Request assistance here" onPress={() => setView({...shell.openRequestFromChurch()})} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}

        {view.route === 'testimonies' ? (
          <>
            <Body>Testimonies</Body>
            <Muted>{view.status}</Muted>
            <Field label="Subject" value={view.testimonyQuery} onChangeText={(value) => setView({...shell.setTestimonyQuery(value)})} />
            <PrimaryButton label="Search testimonies" onPress={() => run(() => shell.openTestimonies())} />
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
                meta={`${item.status} · availability promised: false`}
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
              meta={`${view.selectedRequest?.summary} · dispatch: false`}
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
                meta={`${item.work_category} · ${item.signup_count}/${item.capacity} · tap to open`}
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
              meta={`${view.selectedOpportunity?.work_category || ''} · ${view.selectedOpportunity?.signup_count || 0}/${view.selectedOpportunity?.capacity || 0} · dispatch: false`}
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
                meta={`${item.post_type} · dispatch: false`}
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
                meta={`${view.selectedEvent.post_type} · ${view.selectedEvent.body || ''} · live email: false`}
              />
            ) : null}
            {view.selectedEvent?.event_id ? (
              <PrimaryButton
                label="Reload parish activity"
                onPress={() => run(() => shell.openEvent(view.selectedEvent.event_id))}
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
                meta={`Language: ${view.settings.preferred_language || 'en'} · privacy: ${view.settings.privacy_level || 'PRIVATE'} · Hebrew/Yiddish approved: false`}
              />
            ) : null}
            <PrimaryButton label="Reload account settings" onPress={() => run(() => shell.openSettings())} disabled={view.phase === 'loading'} />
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
                meta={`${item.visibility || 'NAMED'} · charged: false`}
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
                meta={`${view.selectedCharity.visibility || 'NAMED'} · charged: false · dispatch: false`}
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
                meta={`${view.selectedQuestion.moderation_state || 'PENDING_REVIEW'} · autonomous: false · human review: true`}
              />
            ) : null}
            {view.selectedQuestion?.question_id || view.selectedQuestion?.intention_id ? (
              <PrimaryButton
                label="Reload theological question"
                onPress={() => run(() => shell.openQuestion(view.selectedQuestion.question_id || view.selectedQuestion.intention_id))}
                disabled={view.phase === 'loading'}
              />
            ) : null}
            <PrimaryButton label="Learn" onPress={() => run(() => shell.openLearn())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.refreshHome())} />
          </>
        ) : null}
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper}
});
