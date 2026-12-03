// COM-05 dual-entry contract checks. Proposed copy is not production-approved.

export const PROPOSED_COPY = Object.freeze({
  approval: 'PROPOSED',
  catholicEnglish: 'Catholic/Christian',
  hebrewEnglish: 'Hebrew/Jewish',
  hebrew: 'עברי / יהודי',
  yiddish: 'העברעיִש / ייִדיש',
  localizationKeys: Object.freeze({
    catholicEnglish: 'storefront.catholic_christian.label.en',
    hebrewEnglish: 'storefront.hebrew_jewish.label.en',
    hebrew: 'storefront.hebrew_jewish.label.he',
    yiddish: 'storefront.hebrew_jewish.label.yi'
  })
});

export const PROPOSED_CANONICAL = Object.freeze({
  catholicChristian: '/catholic',
  hebrewJewish: '/jewish'
});

export const LOGO_SVG_SHA256_LF = 'CA7F7B254F13769E32BD2991D03E6CEFB053B6468613766995AC9CEDE09D22E1';
export const LOGO_PNG_SHA256 = '364F0A4B803683ABFA41754EDF2EF0060C1109B0677957422F548342D853A114';

const MIRROR_TRANSFORM = /scaleX\(\s*-1\s*\)|scale\(\s*-1\s*,|matrix\(\s*-1\s*,|rotateY\(\s*180deg\s*\)/i;
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

function attributes(raw) {
  const map = new Map();
  for (const match of String(raw).matchAll(/([:@A-Za-z_][\w:.-]*)\s*=\s*"([^"]*)"/g)) {
    map.set(match[1].toLowerCase(), match[2]);
  }
  return map;
}

function mirrored(attrs) {
  return MIRROR_TRANSFORM.test(attrs.get('style') || '') || attrs.get('data-mirror') === 'horizontal';
}

function staticDocument(html) {
  return String(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, (block) => block.replace(/<\/?noscript\b[^>]*>/gi, ''));
}

function push(violations, code) {
  if (!violations.includes(code)) violations.push(code);
}

export function assessDualEntry(html) {
  const violations = [];
  const source = String(html);
  const visible = staticDocument(source);
  if (/<meta\b[^>]*http-equiv\s*=\s*"refresh"/i.test(visible)) push(violations, 'meta-refresh-redirect');
  if (/data-page\s*=\s*"catalog"/i.test(visible)) push(violations, 'root-is-single-catalog');
  if (/href\s*=\s*"\/offertory(?:[/?#"]|$)/i.test(visible) || />\s*Offertory\s*</i.test(visible)) {
    push(violations, 'premature-offertory');
  }
  if (/geolocation|navigator\.(?:language|languages)|Accept-Language/i.test(source)
    && /\/catholic|\/jewish|storefront-choice/i.test(source)) {
    push(violations, 'inference-routing');
  }

  const choices = new Map();
  const stack = [];
  const token = /<!--[\s\S]*?-->|<\/([A-Za-z][\w:-]*)>|<([A-Za-z][\w:-]*)([^>]*)>/g;
  let cursor = 0;
  for (const match of visible.matchAll(token)) {
    const text = visible.slice(cursor, match.index);
    if (/\S/.test(text) && stack.some((frame) => frame.mirror)) push(violations, 'mirrored-text-or-ancestor');
    cursor = match.index + match[0].length;
    if (match[0].startsWith('<!--') || match[0].startsWith('<!')) continue;
    if (match[1]) {
      const name = match[1].toLowerCase();
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index].name === name) {
          stack.splice(index, 1);
          break;
        }
      }
      continue;
    }
    const name = match[2].toLowerCase();
    const attrs = attributes(match[3]);
    const selfClosing = match[0].endsWith('/>') || VOID_TAGS.has(name);
    const emblem = attrs.get('data-emblem') === 'extracted-graphic';
    const mirror = mirrored(attrs);
    if (mirror && !emblem) push(violations, 'mirrored-non-emblem');
    if (mirror && emblem && name !== 'img' && name !== 'svg') push(violations, 'mirrored-non-emblem');
    if (name === 'img' && attrs.get('data-lockup') === 'current-production') {
      if (attrs.get('src') !== '/nyahs-ark-logo.svg' || attrs.get('alt') !== '' || mirror || stack.some((frame) => frame.mirror)) {
        push(violations, 'left-lockup-mirrored-or-replaced');
      }
    }
    if (name === 'a' && attrs.has('data-storefront-choice')) {
      choices.set(attrs.get('data-storefront-choice'), {
        href: attrs.get('href') || '',
        className: attrs.get('class') || '',
        target: attrs.get('data-min-target') || '',
        hidden: /(?:^|\s)hidden(?:\s|=|$)/i.test(match[3]) || /display\s*:\s*none/i.test(attrs.get('style') || '')
      });
    }
    if (!selfClosing) stack.push({name, mirror, emblem});
  }

  const catholic = choices.get('catholic-christian');
  const jewish = choices.get('hebrew-jewish');
  if (!catholic) push(violations, 'missing-catholic-christian-choice');
  if (!jewish) push(violations, 'missing-hebrew-jewish-choice');
  for (const [key, choice] of [['catholic-christian', catholic], ['hebrew-jewish', jewish]]) {
    if (!choice) continue;
    const href = key === 'catholic-christian' ? PROPOSED_CANONICAL.catholicChristian : PROPOSED_CANONICAL.hebrewJewish;
    if (choice.href !== href) push(violations, 'choice-href-mismatch');
    if (!choice.className.split(/\s+/).includes('storefront-choice')) push(violations, 'choices-not-equally-marked');
    if (choice.target !== '44') push(violations, 'choice-target-size-unmarked');
    if (choice.hidden) push(violations, 'choice-not-immediately-operable');
  }
  if (!/<img\b[^>]*data-lockup="current-production"[^>]*src="\/nyahs-ark-logo\.svg"/i.test(visible)) {
    push(violations, 'missing-current-production-lockup');
  }
  if (!/<img\b[^>]*data-emblem="extracted-graphic"/i.test(visible)) push(violations, 'missing-extracted-emblem');
  const labels = [
    [PROPOSED_COPY.catholicEnglish, 'lang="en"', 'dir="ltr"'],
    [PROPOSED_COPY.hebrewEnglish, 'lang="en"', 'dir="ltr"'],
    [PROPOSED_COPY.hebrew, 'lang="he"', 'dir="rtl"'],
    [PROPOSED_COPY.yiddish, 'lang="yi"', 'dir="rtl"']
  ];
  for (const [value, lang, dir] of labels) {
    const present = visible.includes(value) && visible.includes(lang) && visible.includes(dir);
    if (!present) push(violations, 'missing-proposed-labels');
  }
  if (!/<bdi\b[^>]*lang="he"[^>]*dir="rtl"[^>]*>עברי \/ יהודי<\/bdi>/i.test(visible)
    && !/<bdi\b[^>]*dir="rtl"[^>]*lang="he"[^>]*>עברי \/ יהודי<\/bdi>/i.test(visible)) {
    push(violations, 'missing-hebrew-bidi-isolation');
  }
  if (!/<bdi\b[^>]*lang="yi"[^>]*dir="rtl"[^>]*>העברעיִש \/ ייִדיש<\/bdi>/i.test(visible)
    && !/<bdi\b[^>]*dir="rtl"[^>]*lang="yi"[^>]*>העברעיִש \/ ייִדיש<\/bdi>/i.test(visible)) {
    push(violations, 'missing-yiddish-bidi-isolation');
  }
  return {ok: violations.length === 0, violations};
}
