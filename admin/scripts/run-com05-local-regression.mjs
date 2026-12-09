import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const adminRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const focused = [
  'test/storefront-quote-proof-service.test.mjs',
  'test/storefront-stock-mto-service.test.mjs',
  'test/storefront-order-support-service.test.mjs',
  'test/storefront-module-boundary-service.test.mjs',
  'test/storefront-checkout-context-service.test.mjs',
  'test/storefront-product-presentation-service.test.mjs',
  'test/storefront-quote-proof-checkout-service.test.mjs',
  'test/storefront-mto-delay-service.test.mjs',
  'test/storefront-engraving-constraint-service.test.mjs',
  'test/storefront-apparel-option-service.test.mjs',
  'test/catalog-product-kind-variant-service.test.mjs'
];

const result = spawnSync(process.execPath, ['--test', ...focused], {
  cwd: adminRoot,
  encoding: 'utf8',
  windowsHide: true
});
process.stdout.write(result.stdout || '');
process.stderr.write(result.stderr || '');
process.exit(result.status ?? 1);
