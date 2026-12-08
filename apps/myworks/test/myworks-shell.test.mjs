import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createMyWorksShell} from '../src/shell.mjs';

test('MyWorks shell keeps pastoral drafts on-device and never dispatches', () => {
  const shell = createMyWorksShell({
    session: createLocalSession({appId: 'myworks', storage: memoryStorage()})
  });
  shell.setDisplayName('Pat');
  shell.signIn();
  const churches = shell.openChurches();
  assert.equal(churches.churches.length, 0);
  assert.match(churches.status, /does not call \/api\/admin/);
  shell.openRequest();
  shell.setCategory('pastoral');
  shell.setNotes('Please visit when a priest is available.');
  const saved = shell.saveDraft();
  assert.equal(saved.route, 'home');
  assert.equal(saved.drafts[0].status, 'LOCAL_DRAFT');
  assert.equal(saved.drafts[0].dispatched, false);
  assert.equal(saved.drafts[0].emailed, false);
  assert.equal(saved.dispatch, false);
  assert.equal(saved.charged, false);
  assert.equal(saved.website_listed, false);
});
