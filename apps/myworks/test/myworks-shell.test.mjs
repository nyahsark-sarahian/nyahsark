import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createLocalNativeApi} from '../../shared/dev-api.mjs';
import {createMyWorksApi} from '../src/client.mjs';
import {createMyWorksShell} from '../src/shell.mjs';

async function live() {
  const api = await createLocalNativeApi();
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  const client = createMyWorksApi({
    baseUrl: 'http://myworks.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init)),
    getSubject: () => session.getSession()?.subject
  });
  const shell = createMyWorksShell({session, client});
  return {api, shell};
}

test('MyWorks creates a lay profile and routes priest requests as human', async () => {
  const {api, shell} = await live();
  try {
    assert.equal(shell.getView().phase, 'empty');
    shell.setDisplayName('Pat');
    const home = await shell.signIn();
    assert.equal(home.phase, 'success');
    assert.equal(home.profile.faith_scope, 'CATHOLIC');
    assert.equal(home.dispatch, false);
    const churches = await shell.openChurches();
    assert.equal(churches.phase, 'success');
    assert.ok(churches.churches.some((item) => item.public_slug === 'local-sandbox-church'));
    shell.openRequest();
    shell.setCategory('PRIEST_ASSISTANCE');
    shell.setNotes('Please visit when a priest is available.');
    const submitted = await shell.submitRequest();
    assert.equal(submitted.phase, 'success');
    assert.equal(submitted.requests[0].status, 'SUBMITTED');
    assert.equal(submitted.requests[0].immediate_availability_promised, false);
    assert.equal(submitted.requests[0].dispatch, false);
    const queue = await shell.openPriestQueue();
    assert.equal(queue.route, 'priest-queue');
    assert.ok(queue.priestQueue.length >= 1);
    assert.equal(queue.priestQueue[0].immediate_availability_promised, false);
    assert.equal(queue.dispatch, false);
    assert.equal(queue.routing, 'HUMAN');
  } finally {
    api.close();
  }
});
