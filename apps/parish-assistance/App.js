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
import {createParishAssistanceShell} from './src/shell.mjs';

export default function App() {
  const shell = useMemo(() => createParishAssistanceShell({
    session: createLocalSession({appId: 'parish-assistance', storage: memoryStorage()})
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
        <Muted>Catholic only · Concept 08 native app</Muted>
        <Heading>Parish assistance</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Local sign-in stub. Call local emergency services for immediate danger. This app is not 911.</Body>
            <Field label="Display name" value={view.displayName} onChangeText={(value) => setView({...shell.setDisplayName(value)})} />
            <PrimaryButton label="Start local session" onPress={() => run(() => shell.signIn())} />
          </>
        ) : null}

        {view.route === 'home' ? (
          <>
            <Body>Signed in as {view.session?.display_name}.</Body>
            <Muted>{view.status}</Muted>
            {view.drafts.map((draft) => (
              <Card key={draft.draft_id} title={draft.category_id} meta={`${draft.status} · routed: ${String(draft.routed)}`} />
            ))}
            <PrimaryButton label="New assistance request" onPress={() => run(() => shell.openRequest())} />
            <PrimaryButton label="Sign out" onPress={() => run(() => shell.signOut())} />
          </>
        ) : null}

        {view.route === 'request' ? (
          <>
            <Body>Local intake. Existing parish-assistance schema is not duplicated.</Body>
            {view.categories.map((category) => (
              <Card
                key={category.id}
                title={category.label}
                meta={category.id === view.categoryId ? 'Selected' : 'Tap to select'}
                onPress={() => run(() => shell.setCategoryId(category.id))}
              />
            ))}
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
