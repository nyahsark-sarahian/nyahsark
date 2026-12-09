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
      <Screen>
        <Muted>Catholic only · Concept 02 native app</Muted>
        <Heading>Sarahian Rosary</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <PhaseBanner phase={view.phase} emptyLabel="Sign in to pray. Hardware is unavailable." />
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
            {view.mysteries.map((name) => (
              <Card key={name} title={name} meta={name === view.mystery ? 'Selected mystery' : 'Tap to select'} onPress={() => setView({...shell.selectMystery(name)})} />
            ))}
            <PrimaryButton label="Start prayer session" onPress={() => run(() => shell.startPray())} />
            <PrimaryButton label="Devices" onPress={() => setView({...shell.openDevices()})} />
            <PrimaryButton label="Sign out" onPress={() => setView({...shell.signOut()})} />
          </>
        ) : null}

        {view.route === 'pray' ? (
          <>
            <Body>{view.mystery} · bead {view.bead} of {view.totalBeads}</Body>
            <Muted>Illuminated beads: no. Hardware: unavailable.</Muted>
            <PrimaryButton label="Advance bead" onPress={() => run(() => shell.advanceBead())} />
            <PrimaryButton label="Complete session" onPress={() => run(() => shell.completePray())} />
            <PrimaryButton label="Home" onPress={() => setView({...shell.openHome()})} />
          </>
        ) : null}

        {view.route === 'devices' ? (
          <>
            <Body>{view.hardware.reason}</Body>
            <Muted>Lighting: unavailable. Crucifix counts: unavailable.</Muted>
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
