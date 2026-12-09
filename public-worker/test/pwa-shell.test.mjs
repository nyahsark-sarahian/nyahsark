import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';

const root = new URL('../../public/', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

function pngSize(path) {
  const bytes = readFileSync(new URL(path, root));
  assert.equal(bytes.subarray(1, 4).toString('latin1'), 'PNG');
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

test('the web manifest is installable, neutral, and points at real icons', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name, "Nyah's Ark");
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.match(manifest.theme_color, /^#[0-9a-f]{6}$/i);
  assert.match(manifest.background_color, /^#[0-9a-f]{6}$/i);
  // The install entry is the neutral two-choice page, never one storefront.
  assert.equal(/catholic|jewish|hebrew|christian/i.test(JSON.stringify(manifest)), false);
  for (const icon of manifest.icons) {
    assert.equal(existsSync(new URL(icon.src.slice(1), root)), true, icon.src);
    if (icon.type === 'image/png') {
      const [w, h] = pngSize(icon.src.slice(1));
      assert.equal(`${w}x${h}`, icon.sizes);
    }
  }
  const sizes = manifest.icons.map((icon) => icon.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
});

test('the service worker only supplies an offline page and never touches API or cached data', () => {
  const sw = read('sw.js');
  assert.match(sw, /request\.mode !== 'navigate'/);
  assert.match(sw, /startsWith\('\/api\/'\)/);
  assert.match(sw, /OFFLINE_URL/);
  // Only the fixed precache list is ever written, and never a redirected response.
  assert.equal((sw.match(/cache\.put\(/g) || []).length, 1);
  assert.equal(/cache\.add\(|cache\.addAll\(/.test(sw), false);
  assert.match(sw, /response\.redirected/);
  assert.match(sw, /const OFFLINE_URL = '\/offline';/);
  assert.equal(/\/catalog|\/cart|price|checkout/i.test(sw.replace(/\/\/.*$/gm, '')), false);
  const offline = read('offline.html');
  assert.equal(offline.includes('<script'), false);
  assert.equal(/style=|<style/i.test(offline), false);
  assert.match(offline, /Nothing has been saved, ordered, or paid/);
  assert.match(read('pwa.js'), /serviceWorker\.register\('\/sw\.js'/);
});

test('entry pages link the manifest; the root stays script-free and storefront pages register it', () => {
  const home = read('index.html');
  assert.match(home, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.equal(home.includes('<script'), false);
  for (const page of ['catholic/index.html', 'jewish/index.html']) {
    const html = read(page);
    assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
    assert.match(html, /<script src="\/pwa\.js" defer><\/script>/);
  }
});
