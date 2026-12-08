import {StatusBar} from 'expo-status-bar';
import {useMemo, useState} from 'react';
import {SafeAreaView, StyleSheet} from 'react-native';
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
  PrimaryButton,
  Screen
} from '../shared/NativeChrome.js';
import {createMyWorksShell} from './src/shell.mjs';

export default function App() {
  const shell = useMemo(() => createMyWorksShell({
    session: createLocalSession({appId: 'myworks', storage: memoryStorage()})
  }), []);
  const [view, setView] = useState(() => shell.getView());

  function run(action) {
    try {
      setView({...action()});
    } catch (error) {
      setView({...shell.getView(), error: error.message});
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Screen>
        <Muted>Catholic only · Concept 03 native app</Muted>
        <Heading>MyWorks</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Local sign-in stub. This is not priest dispatch and does not use website identity.</Body>
            <Field label="Display name" value={view.displayName} onChangeText={(value) => setView({...shell.setDisplayName(value)})} />
            <PrimaryButton label="Start local session" onPress={() => run(() => shell.signIn())} />
          </>
        ) : null}

        {view.route === 'home' ? (
          <>
            <Body>Signed in as {view.session?.display_name}.</Body>
            <Muted>{view.status}</Muted>
            {view.drafts.map((draft) => (
              <Card key={draft.draft_id} title={`${draft.category} draft`} meta={`${draft.status} · dispatched: ${String(draft.dispatched)}`} />
            ))}
            <PrimaryButton label="Churches" onPress={() => run(() => shell.openChurches())} />
            <PrimaryButton label="Request assistance" onPress={() => run(() => shell.openRequest())} />
            <PrimaryButton label="Sign out" onPress={() => run(() => shell.signOut())} />
          </>
        ) : null}

        {view.route === 'churches' ? (
          <>
            <Body>No public church directory is called from this shell.</Body>
            <Muted>{view.status}</Muted>
            <PrimaryButton label="Home" onPress={() => run(() => shell.openHome())} />
          </>
        ) : null}

        {view.route === 'request' ? (
          <>
            <Body>Local draft only. Not Anointing dispatch. Not a live email.</Body>
            <Field label="Category" value={view.category} onChangeText={(value) => setView({...shell.setCategory(value)})} />
            <Field label="Request notes" value={view.notes} onChangeText={(value) => setView({...shell.setNotes(value)})} />
            <PrimaryButton label="Save local draft" onPress={() => run(() => shell.saveDraft())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openHome())} />
          </>
        ) : null}
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper}
});
