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
import {createRosaryShell} from './src/shell.mjs';

export default function App() {
  const shell = useMemo(() => createRosaryShell({
    session: createLocalSession({appId: 'rosary', storage: memoryStorage()})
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
        <Muted>Catholic only · Concept 02 native app</Muted>
        <Heading>Sarahian Rosary</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Local sign-in stub. This does not pair hardware and does not use website identity.</Body>
            <Field label="Display name" value={view.displayName} onChangeText={(value) => setView({...shell.setDisplayName(value)})} />
            <PrimaryButton label="Start local session" onPress={() => run(() => shell.signIn())} />
          </>
        ) : null}

        {view.route === 'home' ? (
          <>
            <Body>Signed in as {view.session?.display_name}.</Body>
            <Muted>{view.status}</Muted>
            <PrimaryButton label="Pray a decade" onPress={() => run(() => shell.openPray())} />
            <PrimaryButton label="Devices" onPress={() => run(() => shell.openDevices())} />
            <PrimaryButton label="Sign out" onPress={() => run(() => shell.signOut())} />
          </>
        ) : null}

        {view.route === 'pray' ? (
          <>
            <Body>{view.mystery} mysteries · bead {view.bead} of {view.totalBeads}</Body>
            {view.mysteries.map((name) => (
              <Card key={name} title={name} meta={name === view.mystery ? 'Selected' : 'Tap to select'} onPress={() => run(() => shell.selectMystery(name))} />
            ))}
            <PrimaryButton label="Advance bead" onPress={() => run(() => shell.advanceBead())} />
            <PrimaryButton label="Home" onPress={() => run(() => shell.openHome())} />
          </>
        ) : null}

        {view.route === 'devices' ? (
          <>
            <Body>{view.hardware.reason}</Body>
            <Muted>Lighting: unavailable. Crucifix counts: unavailable.</Muted>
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
