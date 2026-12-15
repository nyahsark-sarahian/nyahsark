import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const chrome = readFileSync(new URL('../NativeChrome.js', import.meta.url), 'utf8');
const theme = readFileSync(new URL('../theme.mjs', import.meta.url), 'utf8');

test('shared native chrome exposes status, alert, header, and 44px targets', () => {
  assert.match(chrome, /accessibilityRole="header"/);
  assert.match(chrome, /accessibilityRole=\{phase === 'error' \? 'alert' : 'status'\}/);
  assert.match(chrome, /accessibilityLiveRegion=\{phase === 'error' \? 'assertive' : 'polite'\}/);
  assert.match(chrome, /accessibilityRole="alert"/);
  assert.match(chrome, /accessibilityLiveRegion="assertive"/);
  assert.match(chrome, /accessibilityState=\{\{disabled: Boolean\(disabled\)\}\}/);
  assert.match(chrome, /const spoken = \[title, meta\]\.filter\(Boolean\)\.join\('\. '\)/);
  assert.match(chrome, /accessibilityLabel=\{spoken\}/);
  assert.match(chrome, /accessible accessibilityRole="text"/);
  assert.match(chrome, /allowFontScaling/);
  assert.match(chrome, /importantForAccessibility="no"/);
  assert.match(chrome, /keyboardDismissMode="on-drag"/);
  assert.match(chrome, /returnKeyType="done"/);
  assert.match(theme, /minTarget: 44/);
  assert.match(chrome, /minHeight: theme\.minTarget/);
  assert.match(chrome, /accessibilityLanguage="en"/);
  assert.match(chrome, /Skip to main content/);
  assert.match(chrome, /NativeUxBanners/);
  assert.match(chrome, /ACCESSIBILITY_BANNER/);
  assert.match(chrome, /OFFLINE_BANNER/);
  assert.match(chrome, /ENGLISH_COPY_BANNER/);
  assert.match(chrome, /NativeUxContext/);
  assert.match(chrome, /textContrast/);
  assert.match(chrome, /headingLarge/);
  assert.match(theme, /not listed, linked, or advertised on nyahsark.com/);
});
