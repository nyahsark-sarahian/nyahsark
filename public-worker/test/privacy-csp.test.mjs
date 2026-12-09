import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import worker from '../gallery-worker.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const text = (path) => readFileSync(join(root, path), 'utf8');
const INLINE_MODULE = /<script\b[^>]*\btype=["']module["'][^>]*>\s*[^<]/i;
const ASSET_CSP = "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'";

function offertoryHtmlFiles(dir = join(root, 'public', 'offertory')) {
  const found = [];
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...offertoryHtmlFiles(path));
    else if (entry.name.endsWith('.html')) found.push(path);
  }
  return found;
}

test('privacy notice covers artisan inquiry and Offertory without listing Offertory on public storefronts', () => {
  const privacy = text('public/privacy.html');
  assert.match(privacy, /Inclusive Artisan/);
  assert.match(privacy, /encrypted/);
  assert.match(privacy, /medical diagnos/i);
  assert.match(privacy, /ARTISAN_CONTACT_KEY|dedicated artisan contact key/i);
  assert.match(privacy, /Catholic Offertory/);
  assert.match(privacy, /not listed on the storefront choice page/);
  assert.equal(/href=["']\/offertory/.test(privacy), false);
  assert.equal(privacy.includes('does not include an account system, online checkout, contact-form submission'), false);

  const publicSurfaces = [
    text('public/index.html'),
    text('public/catholic/index.html'),
    text('public/jewish/index.html'),
    text('public/cart.html')
  ];
  for (const html of publicSurfaces) {
    assert.equal(html.includes('/offertory'), false);
  }
});

test('artisan and Offertory website pages keep scripts external so CSP can stay self-only', () => {
  const artisanApply = text('public/artisans/apply.html');
  assert.equal(INLINE_MODULE.test(artisanApply), false);
  assert.match(artisanApply, /src="\/artisans\/apply\.js"/);
  assert.match(artisanApply, /name="website"/);
  assert.match(artisanApply, /class="hp"/);
  assert.match(text('public/artisans/apply.js'), /\/api\/artisans\/applications/);
  assert.match(text('public/artisans/apply.js'), /website:/);

  const offertoryPages = offertoryHtmlFiles();
  assert.ok(offertoryPages.length >= 7);
  for (const path of offertoryPages) {
    const html = readFileSync(path, 'utf8');
    assert.equal(INLINE_MODULE.test(html), false, path);
    assert.match(html, /<script type="module" src="[^"]+\.js">/, path);
  }
});

test('public worker attaches self-only CSP to artisan, privacy, and Offertory HTML assets', async () => {
  const html = '<!doctype html><title>asset</title>';
  const env = {
    GALLERY_ORIGIN: 'https://nyahsark.com',
    CATHOLIC_STOREFRONT_MODE: 'active',
    HEBREW_JEWISH_STOREFRONT_MODE: 'active',
    ASSETS: {
      fetch: async () => new Response(html, {
        status: 200,
        headers: {'Content-Type': 'text/html; charset=utf-8'}
      })
    }
  };
  for (const path of ['/artisans', '/artisans/apply.html', '/privacy.html', '/offertory/', '/offertory/give/']) {
    const response = await worker.fetch(new Request('https://nyahsark.com' + path), env);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-security-policy'), ASSET_CSP, path);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff', path);
    assert.equal(response.headers.get('x-frame-options'), 'DENY', path);
  }

  const headersFile = text('public/_headers');
  assert.match(headersFile, /script-src 'self'/);
  assert.equal(headersFile.includes("script-src 'self' 'unsafe-inline'"), false);
  assert.match(headersFile, /connect-src 'self'/);
});
