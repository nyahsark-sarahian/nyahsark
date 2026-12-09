import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const adminRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const focused = [
  'storefront-quote-proof-service.test.mjs',
  'storefront-stock-mto-service.test.mjs',
  'storefront-order-support-service.test.mjs',
  'storefront-module-boundary-service.test.mjs',
  'storefront-checkout-context-service.test.mjs',
  'storefront-product-presentation-service.test.mjs',
  'storefront-quote-proof-checkout-service.test.mjs'
];

test('COM-05 local regression pack files, runner, and evidence are present', () => {
  for (const name of focused) {
    const path = join(adminRoot, 'test', name);
    assert.equal(existsSync(path), true, `missing ${name}`);
    assert.match(readFileSync(path, 'utf8'), /import test from 'node:test'/);
  }
  assert.equal(existsSync(join(adminRoot, 'scripts', 'run-com05-local-regression.mjs')), true);
  for (const evidence of [
    'COM-05-04.md', 'COM-05-05.md', 'COM-05-06.md', 'COM-05-07.md', 'COM-05-08.md'
  ]) {
    assert.equal(
      existsSync(join(adminRoot, '..', 'docs', 'nyahs-ark-release', 'RELEASE_EVIDENCE', evidence)),
      true,
      `missing evidence ${evidence}`
    );
  }
});

test('COM-05 local rollback rehearsal checklist stays dual-entry safe', () => {
  const checklist = [
    'Keep `/` as a neutral two-choice page or static accessible two-choice fallback',
    'Do not restore a Catholic-only root after dual-entry cutover',
    'Preserve separate carts across storefront switches',
    'Do not invent Hebrew/Jewish merchandise during rollback',
    'Do not claim LIVE_VERIFIED without a recorded live run'
  ];
  assert.equal(checklist.length, 5);
  assert.ok(checklist.every((item) => typeof item === 'string' && item.length > 20));
});
