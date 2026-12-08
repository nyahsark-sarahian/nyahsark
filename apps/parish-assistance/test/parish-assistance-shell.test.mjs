import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createParishAssistanceShell} from '../src/shell.mjs';

test('Parish assistance shell saves a local draft and is not emergency routing', () => {
  const shell = createParishAssistanceShell({
    session: createLocalSession({appId: 'parish-assistance', storage: memoryStorage()})
  });
  shell.setDisplayName('Pat');
  const home = shell.signIn();
  assert.equal(home.emergency, false);
  assert.match(home.status, /not 911/i);
  shell.openRequest();
  shell.setCategoryId('homebound');
  shell.setNotes('Homebound Communion when a minister is available.');
  const saved = shell.saveDraft();
  assert.equal(saved.drafts[0].category_id, 'homebound');
  assert.equal(saved.drafts[0].routed, false);
  assert.equal(saved.drafts[0].emailed, false);
  assert.equal(saved.charged, false);
  assert.equal(saved.live_email, false);
  assert.equal(saved.app_store_submit, false);
  assert.equal(saved.website_listed, false);
});
