import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {call, context} from './helpers.mjs';

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

test('public and applicant pages expose accessible structure and no tracking', async () => {
  const {app} = context();
  const home = await call(app, 'GET', '/contribute');
  const applicant = await call(app, 'GET', '/contribute/applicant');
  for (const page of [home.json, applicant.json]) {
    assert.match(page, /lang="en"/);
    assert.match(page, /href="#main"/);
    assert.match(page, /<main id="main"/);
    assert.match(page, /noindex/);
    assert.doesNotMatch(page, /google-analytics|gtag\(|facebook|doubleclick/i);
  }
  assert.match(applicant.json, /type="checkbox"/);
  assert.doesNotMatch(applicant.json, /<input[^>]*\schecked(?:[\s=>]|$)/i);
  assert.match(applicant.json, /SYNTHETIC \/ NOT A REAL VERIFICATION/);
  assert.match(applicant.json, /<label for="email">/);
  const script = await call(app, 'GET', '/contribute/app.js');
  assert.equal(script.json.includes('innerHTML'), false);
  assert.match(script.json, /faith_motivation/);
  assert.match(script.json, /delete data\.motivation/);
});

test('contributor source does not call the network or embed a credential', () => {
  const files = walk(fileURLToPath(new URL('../src', import.meta.url)));
  const joined = files.filter((file) => file.endsWith('.js')).map((file) => readFileSync(file, 'utf8')).join('\n');
  assert.equal(joined.includes('globalThis.fetch'), false);
  assert.doesNotMatch(joined, /BEGIN [A-Z ]*PRIVATE KEY|sb_secret_|service_role|AKIA[0-9A-Z]{16}/);
  assert.doesNotMatch(joined, /synthetic\+[a-z0-9._-]+@(?!example\.test)/);
});
