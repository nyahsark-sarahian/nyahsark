import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scanSourceText} from '../../scripts/quality.mjs';

const workflow = readFileSync(new URL('../../.github/workflows/quality.yml', import.meta.url), 'utf8');
const gitattributes = readFileSync(new URL('../../.gitattributes', import.meta.url), 'utf8');
const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const quality = readFileSync(new URL('../../scripts/quality.mjs', import.meta.url), 'utf8');

test('quality workflow is local-safe: Node/npm ci, syntax, audit, secret scan, diff-check, no deploy', () => {
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm run check/);
  assert.match(workflow, /npm run secrets/);
  assert.match(workflow, /npm run diff-check/);
  assert.match(workflow, /npm audit --audit-level=high/);
  assert.match(workflow, /node-version-file: package.json/);
  assert.doesNotMatch(workflow, /wrangler deploy(?! --dry-run)/);
  assert.doesNotMatch(workflow, /CLOUDFLARE_API_TOKEN|STRIPE_SECRET|SUPABASE_SERVICE|SARAH_AUTH_SUB/);
  assert.match(workflow, /permissions:\s*\n\s+contents: read/);
});

test('package quality scripts and engines are declared without production secrets', () => {
  assert.equal(pkg.engines.node, '24');
  assert.match(String(pkg.engines.npm), />=10/);
  assert.equal(pkg.scripts.check.startsWith('node --check'), true);
  assert.equal(pkg.scripts.secrets, 'node scripts/quality.mjs secrets');
  assert.equal(pkg.scripts['diff-check'], 'node scripts/quality.mjs diff-check');
  assert.equal(pkg.scripts.quality, 'node scripts/quality.mjs');
  assert.equal(pkg.scripts['lint:syntax'], pkg.scripts.check);
});

test('LF source policy is explicit and secret scan ignores labeled fixtures', () => {
  assert.match(gitattributes, /\*\.js text eol=lf/);
  assert.match(gitattributes, /\*\.mjs text eol=lf/);
  assert.match(gitattributes, /\*\.html text eol=lf/);
  assert.match(gitattributes, /\*\.yml text eol=lf/);
  const clean = scanSourceText('const key = "sk_live_forbidden";\nconst other = "rk_test_unit_only_not_a_real_key";\n');
  assert.deepEqual(clean, []);
  const leaked = ['sk_live_', 'thisLooksLikeALiveSecretValue'].join('');
  const live = scanSourceText(`const leaked = "${leaked}";\n`);
  assert.equal(live.length, 1);
  assert.match(live[0], /sk_live_/);
  assert.match(quality, /git diff --check/);
});
