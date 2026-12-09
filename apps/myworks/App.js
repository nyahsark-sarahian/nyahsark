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
        <PhaseBanner phase={view.phase} emptyLabel="Create a lay profile to continue." />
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
            {view.requests.map((item) => (
              <Card key={item.request_id} title={item.category} meta={`${item.status} · dispatch: false · ${item.summary}`} />
            ))}
            <PrimaryButton label="Churches" onPress={() => run(() => shell.openChurches())} />
            <PrimaryButton label="Request priest assistance" onPress={() => setView({...shell.openRequest()})} />
            <PrimaryButton label="Priest human queue" onPress={() => run(() => shell.openPriestQueue())} />
            <PrimaryButton label="Sign out" onPress={() => setView({...shell.signOut()})} />
          </>
        ) : null}

        {view.route === 'churches' ? (
          <>
            <Body>Participating churches</Body>
            <Muted>{view.status}</Muted>
            {view.churches.map((church) => (
              <Card key={church.church_id} title={church.display_name} meta={`${church.city}, ${church.region} · ${church.source_label}`} />
            ))}
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
          </>
        ) : null}

        {view.route === 'request' ? (
          <>
            <Body>Human routing only. Call 911 for an emergency. No priest is promised.</Body>
            {view.categories.map((name) => (
              <Card key={name} title={name} meta={name === view.category ? 'Selected' : 'Tap to select'} onPress={() => setView({...shell.setCategory(name)})} />
            ))}
            <Field label="Request notes" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Submit for human routing" onPress={() => run(() => shell.submitRequest())} />
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
          </>
        ) : null}

        {view.route === 'priest-queue' ? (
          <>
            <Body>Priest queue. Review is human. Nothing is dispatched.</Body>
            <Muted>{view.status}</Muted>
            {view.priestQueue.map((item) => (
              <Card key={item.request_id} title={item.category} meta={`${item.urgency} · ${item.status} · availability promised: false`} />
            ))}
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
