import {Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {theme} from './theme.mjs';

const headingFont = Platform.OS === 'ios' ? 'Georgia' : 'serif';

export function Screen({children}) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      accessibilityRole="none"
    >
      {children}
    </ScrollView>
  );
}

export function Heading({children}) {
  return <Text accessibilityRole="header" allowFontScaling style={styles.heading}>{children}</Text>;
}

export function Body({children}) {
  return <Text allowFontScaling style={styles.body}>{children}</Text>;
}

export function Muted({children}) {
  return <Text allowFontScaling style={styles.muted}>{children}</Text>;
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
  content: {padding: 20, paddingBottom: 48, gap: 12},
  heading: {color: theme.ink, fontFamily: headingFont, fontSize: 28, lineHeight: 34},
  body: {color: theme.ink, fontSize: 16, lineHeight: 24},
  muted: {color: theme.muted, fontSize: 14, lineHeight: 20},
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
