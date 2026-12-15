import {createContext, useContext} from 'react';
import {Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {theme} from './theme.mjs';
import {ACCESSIBILITY_BANNER, ADVERTISING_ID_BANNER, BACKGROUND_FETCH_BANNER, BIOMETRIC_BANNER, BLUETOOTH_BANNER, CALENDAR_BANNER, CAPTURE_CONSENT_BANNER, CATHOLIC_ONLY_BANNER, CLIPBOARD_BANNER, CONTACTS_BANNER, DUAL_ENTRY_BANNER, ENGLISH_COPY_BANNER, KEYBOARD_FOCUS_BANNER, LOCAL_SESSION_BANNER, LOCATION_BANNER, MIXED_CATALOG_BANNER, NEARBY_BANNER, NFC_BANNER, OFFLINE_BANNER, PHOTO_BYTES_BANNER, PRIVACY_PREFERENCE_BANNER, QUEUED_NOTICE_BANNER, SCREEN_CAPTURE_BANNER, SENSORS_BANNER, SESSION_TIMEOUT_BANNER, SMS_BANNER, USB_BANNER, VAULT_BYTES_BANNER, WIFI_BANNER} from './native-ux-overlay.mjs';

const NativeUxContext = createContext({largeText: false, highContrast: false, reduceMotion: false});

function useNativeUx() {
  return useContext(NativeUxContext);
}

const headingFont = Platform.OS === 'ios' ? 'Georgia' : 'serif';

export function SkipLink({onPress}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel="Skip to main content"
      accessibilityHint="Stays on this phone. Website skip-selector APIs are not called."
      style={({pressed}) => [styles.skipLink, pressed ? styles.skipLinkPressed : null]}
    >
      <Text allowFontScaling style={styles.skipLinkText}>Skip to main content</Text>
    </Pressable>
  );
}

export function NativeUxBanners({nativeUx, onSkip}) {
  const accessibility = nativeUx?.accessibility;
  const offline = nativeUx?.offline;
  return (
    <>
      <SkipLink onPress={onSkip} />
      <Notice>{ENGLISH_COPY_BANNER}</Notice>
      <Notice>{ACCESSIBILITY_BANNER}</Notice>
      <Notice>{CATHOLIC_ONLY_BANNER}</Notice>
      <Notice>{DUAL_ENTRY_BANNER}</Notice>
      <Notice>{PRIVACY_PREFERENCE_BANNER}</Notice>
      <Notice>{SESSION_TIMEOUT_BANNER}</Notice>
      <Notice>{MIXED_CATALOG_BANNER}</Notice>
      <Notice>{QUEUED_NOTICE_BANNER}</Notice>
      <Notice>{KEYBOARD_FOCUS_BANNER}</Notice>
      <Notice>{CAPTURE_CONSENT_BANNER}</Notice>
      <Notice>{PHOTO_BYTES_BANNER}</Notice>
      <Notice>{VAULT_BYTES_BANNER}</Notice>
      <Notice>{LOCATION_BANNER}</Notice>
      <Notice>{CONTACTS_BANNER}</Notice>
      <Notice>{CLIPBOARD_BANNER}</Notice>
      <Notice>{BIOMETRIC_BANNER}</Notice>
      <Notice>{ADVERTISING_ID_BANNER}</Notice>
      <Notice>{BACKGROUND_FETCH_BANNER}</Notice>
      <Notice>{CALENDAR_BANNER}</Notice>
      <Notice>{SMS_BANNER}</Notice>
      <Notice>{SENSORS_BANNER}</Notice>
      <Notice>{NFC_BANNER}</Notice>
      <Notice>{BLUETOOTH_BANNER}</Notice>
      <Notice>{NEARBY_BANNER}</Notice>
      <Notice>{SCREEN_CAPTURE_BANNER}</Notice>
      <Notice>{USB_BANNER}</Notice>
      <Notice>{WIFI_BANNER}</Notice>
      <Notice>{LOCAL_SESSION_BANNER}</Notice>
      <Notice>{OFFLINE_BANNER}</Notice>
      <Muted>{`A11y overlay · large text: ${String(Boolean(accessibility?.large_text))} · high contrast: ${String(Boolean(accessibility?.high_contrast))} · reduce motion: ${String(Boolean(accessibility?.reduce_motion))} · WCAG live: ${String(Boolean(accessibility?.live_wcag_claimed))}`}</Muted>
      <Muted>{`Offline overlay · queued: ${String(Boolean(offline?.queued_only))} · push: ${String(Boolean(offline?.live_push_sent))} · email: ${String(Boolean(offline?.live_email))}`}</Muted>
    </>
  );
}

export function Screen({children, largeText = false, highContrast = false, reduceMotion = false}) {
  return (
    <NativeUxContext.Provider value={{largeText, highContrast, reduceMotion}}>
      <ScrollView
        style={[styles.scroll, highContrast ? styles.scrollContrast : null]}
        contentContainerStyle={[styles.content, largeText ? styles.contentLarge : null]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        accessibilityRole="none"
        accessibilityLanguage="en"
        accessibilityLiveRegion={reduceMotion ? 'none' : undefined}
      >
        {children}
      </ScrollView>
    </NativeUxContext.Provider>
  );
}

export function Heading({children}) {
  const ux = useNativeUx();
  return (
    <Text
      accessibilityRole="header"
      allowFontScaling
      style={[styles.heading, ux.highContrast ? styles.textContrast : null, ux.largeText ? styles.headingLarge : null]}
    >
      {children}
    </Text>
  );
}

export function Body({children}) {
  const ux = useNativeUx();
  return (
    <Text allowFontScaling style={[styles.body, ux.highContrast ? styles.textContrast : null, ux.largeText ? styles.bodyLarge : null]}>
      {children}
    </Text>
  );
}

export function Muted({children}) {
  const ux = useNativeUx();
  return (
    <Text allowFontScaling style={[styles.muted, ux.highContrast ? styles.mutedContrast : null, ux.largeText ? styles.bodyLarge : null]}>
      {children}
    </Text>
  );
}

export function Notice({children}) {
  return (
    <View style={styles.notice} accessible accessibilityRole="text">
      <Text allowFontScaling style={styles.noticeText}>{children}</Text>
    </View>
  );
}

export function ErrorText({children}) {
  if (!children) return null;
  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      allowFontScaling
      style={styles.error}
    >
      {children}
    </Text>
  );
}

export function PhaseBanner({phase, emptyLabel = 'Nothing to show yet.'}) {
  const label = {
    empty: emptyLabel,
    loading: 'Loading…',
    error: 'Something went wrong.',
    success: 'Ready.'
  }[phase] || phase;
  return (
    <Text
      accessibilityRole={phase === 'error' ? 'alert' : 'status'}
      accessibilityLiveRegion={phase === 'error' ? 'assertive' : 'polite'}
      accessibilityLabel={`Status: ${label}`}
      allowFontScaling
      style={phase === 'error' ? styles.error : styles.muted}
    >
      {label}
    </Text>
  );
}

export function Field({label, value, onChangeText, placeholder, keyboardType, accessibilityHint}) {
  return (
    <View style={styles.field}>
      <Text allowFontScaling importantForAccessibility="no" style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.muted}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        allowFontScaling
        style={styles.input}
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
      />
    </View>
  );
}

export function PrimaryButton({label, onPress, disabled}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{disabled: Boolean(disabled)}}
      style={({pressed}) => [
        styles.button,
        disabled ? styles.buttonDisabled : null,
        pressed && !disabled ? styles.buttonPressed : null
      ]}
    >
      <Text allowFontScaling style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

export function Card({title, meta, onPress, accessibilityHint}) {
  const spoken = [title, meta].filter(Boolean).join('. ');
  const inner = (
    <>
      <Text allowFontScaling style={styles.cardTitle}>{title}</Text>
      {meta ? <Text allowFontScaling style={styles.cardMeta}>{meta}</Text> : null}
    </>
  );
  if (!onPress) {
    return (
      <View accessible accessibilityRole="text" accessibilityLabel={spoken} style={styles.card}>
        {inner}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint={accessibilityHint}
      style={({pressed}) => [styles.card, pressed ? styles.cardPressed : null]}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {flex: 1, backgroundColor: theme.paper},
  scrollContrast: {backgroundColor: '#111111'},
  content: {padding: 20, paddingBottom: 48, gap: 12},
  contentLarge: {paddingTop: 24, gap: 16},
  skipLink: {
    minHeight: theme.minTarget,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderColor: theme.line,
    borderWidth: 1,
    backgroundColor: theme.surface
  },
  skipLinkPressed: {backgroundColor: theme.surfaceStrong},
  skipLinkText: {color: theme.ink, fontSize: 16, fontWeight: '700'},
  heading: {color: theme.ink, fontFamily: headingFont, fontSize: 28, lineHeight: 34},
  headingLarge: {fontSize: 32, lineHeight: 40},
  body: {color: theme.ink, fontSize: 16, lineHeight: 24},
  bodyLarge: {fontSize: 18, lineHeight: 28},
  muted: {color: theme.muted, fontSize: 14, lineHeight: 20},
  textContrast: {color: '#ffffff'},
  mutedContrast: {color: '#f3f3f3'},
  notice: {
    backgroundColor: theme.surfaceStrong,
    borderColor: theme.line,
    borderWidth: 1,
    padding: 12
  },
  noticeText: {color: theme.ink, fontSize: 14, lineHeight: 20},
  error: {color: '#8e253c', fontSize: 15, lineHeight: 22},
  field: {gap: 6},
  label: {color: theme.ink, fontSize: 15, fontWeight: '600'},
  input: {
    minHeight: theme.minTarget,
    borderColor: theme.line,
    borderWidth: 1,
    backgroundColor: theme.surface,
    color: theme.ink,
    paddingHorizontal: 12,
    fontSize: 16
  },
  button: {
    minHeight: theme.minTarget,
    backgroundColor: theme.wine,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16
  },
  buttonPressed: {backgroundColor: theme.plum},
  buttonDisabled: {opacity: 0.5},
  buttonLabel: {color: '#fff', fontSize: 16, fontWeight: '700'},
  card: {
    backgroundColor: theme.surface,
    borderColor: theme.line,
    borderWidth: 1,
    padding: 12,
    minHeight: theme.minTarget,
    gap: 4
  },
  cardPressed: {backgroundColor: theme.surfaceStrong},
  cardTitle: {color: theme.ink, fontSize: 16, fontWeight: '700'},
  cardMeta: {color: theme.muted, fontSize: 14, lineHeight: 20}
});
