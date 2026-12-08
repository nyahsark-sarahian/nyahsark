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
  PrimaryButton,
  Screen
} from '../shared/NativeChrome.js';
import {createOffertoryApi} from './src/client.mjs';
import {createOffertoryShell} from './src/shell.mjs';

export default function App() {
  const shell = useMemo(() => createOffertoryShell({
    session: createLocalSession({appId: 'offertory', storage: memoryStorage()}),
    client: createOffertoryApi({
      baseUrl: resolveApiBase({
        env: typeof process !== 'undefined' ? process.env : {},
        platform: Platform.OS
      })
    })
  }), []);
  const [view, setView] = useState(() => shell.getView());

  async function run(action) {
    try {
      setView({...await action()});
    } catch (error) {
      setView({...shell.getView(), error: error.message});
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Screen>
        <Muted>Catholic only · Concept 01 native app</Muted>
        <Heading>Offertory</Heading>
        <Notice>{APP_NOTICE}</Notice>
        <ErrorText>{view.error}</ErrorText>

        {view.route === 'sign-in' ? (
          <>
            <Body>Local sign-in stub. This does not call website identity and does not create a production account.</Body>
            <Field
              label="Display name"
              value={view.displayName}
              onChangeText={(value) => setView({...shell.setDisplayName(value)})}
            />
            <PrimaryButton label="Start local session" onPress={() => run(() => shell.signIn())} />
          </>
        ) : null}

        {view.route === 'directory' ? (
          <>
            <Body>Signed in as {view.session?.display_name}. Search the Catholic parish directory.</Body>
            <Field label="Parish or city" value={view.query} onChangeText={(value) => setView({...shell.setQuery(value)})} />
            <Field label="Country" value={view.country} onChangeText={(value) => setView({...shell.setCountry(value)})} placeholder="US" />
            <PrimaryButton label="Search directory" onPress={() => run(() => shell.searchParishes())} />
            <Muted>{view.status}</Muted>
            {view.parishes.map((parish) => (
              <Card
                key={parish.parish_id}
                title={parish.display_name}
                meta={[
                  [parish.city, parish.region, parish.country_code].filter(Boolean).join(', '),
                  parish.directory_status,
                  parish.giving_eligible ? 'Giving eligible' : 'Not giving-eligible',
                  parish.source_label ? `Source: ${parish.source_label}` : null
                ].filter(Boolean).join(' · ')}
                onPress={() => run(() => shell.openParish(parish.public_slug))}
                accessibilityHint="Open parish and uncharged give-intent"
              />
            ))}
            <PrimaryButton label="Sign out" onPress={() => setView({...shell.signOut()})} />
          </>
        ) : null}

        {view.route === 'parish' || view.route === 'give' ? (
          <>
            <Body>{view.selectedParish?.display_name}</Body>
            <Muted>{view.status}</Muted>
            {view.route === 'give' ? (
              <>
                {view.funds.map((fund) => (
                  <Card
                    key={fund.fund_id}
                    title={fund.display_name}
                    meta={`${fund.public_code} · ${view.selectedFundId === fund.fund_id ? 'Selected' : 'Tap to select'}`}
                    onPress={() => setView({...shell.selectFund(fund.fund_id)})}
                  />
                ))}
                <Field
                  label="Amount in US dollars"
                  value={view.amountText}
                  onChangeText={(value) => setView({...shell.setAmountText(value)})}
                  keyboardType="decimal-pad"
                  accessibilityHint="Uncharged intent only"
                />
                <PrimaryButton label="Record uncharged give-intent" onPress={() => run(() => shell.submitGiveIntent())} />
              </>
            ) : null}
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}

        {view.route === 'confirmation' ? (
          <>
            <Body>Give-intent recorded. This is not a payment receipt and not tax substantiation.</Body>
            <Card
              title={view.confirmation?.donor_reference || 'No reference'}
              meta={[
                `Amount: ${(Number(view.confirmation?.amount_cents || 0) / 100).toFixed(2)} ${view.confirmation?.currency_code || 'USD'}`,
                `Charged: ${String(Boolean(view.confirmation?.charged))}`,
                `Email sent: ${String(Boolean(view.confirmation?.email_sent || view.confirmation?.live_email))}`,
                view.confirmation?.notice
              ].filter(Boolean).join('\n')}
            />
            <PrimaryButton label="Back to directory" onPress={() => setView({...shell.backToDirectory()})} />
          </>
        ) : null}
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: theme.paper}
});
