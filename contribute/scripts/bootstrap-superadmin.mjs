import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {wrapDatabase} from '../src/db.js';
import {testKeyRing} from '../src/seal.js';
import {bootstrapCommandPlan, prepareSuperadminBootstrap} from '../src/bootstrap.js';

const args = process.argv.slice(2);
if (args.some((arg) => arg.startsWith('--password') || arg.includes('@') || arg.toLowerCase().includes('secret'))) {
  console.log(JSON.stringify({status: 'blocked', reason: 'credential_argument_refused', temporaryPasswordGenerated: false}));
  process.exit(2);
}

const email = process.env.MARK_SUPERADMIN_EMAIL || '';
const plan = bootstrapCommandPlan({
  environment: process.env.TARGET_ENVIRONMENT || '',
  allowProduction: process.env.ALLOW_PRODUCTION_ACCOUNT_PROVISIONING,
  email
});
if (plan.report) {
  console.log(JSON.stringify(plan.report));
  process.exit(plan.exitCode);
}

const sqlite = new DatabaseSync(':memory:');
const db = wrapDatabase(sqlite);
db.exec(`${readFileSync(new URL('../migrations/0001_contributor_qualification.sql', import.meta.url), 'utf8')}\n${readFileSync(new URL('../migrations/0002_session_authority.sql', import.meta.url), 'utf8')}`);
const env = {...testKeyRing(), EXECUTION_ENVIRONMENT: 'local'};
const store = {
  location: 'refused_plaintext_file',
  async put() {
    throw new Error('DPAPI handoff is not executed by the default local command');
  }
};
const report = await prepareSuperadminBootstrap(db, env, {
  environment: 'local',
  email,
  now: new Date().toISOString(),
  store,
  allowNonsyntheticLocalHandoff: true
});
console.log(JSON.stringify({...report, temporaryPassword: undefined}));
