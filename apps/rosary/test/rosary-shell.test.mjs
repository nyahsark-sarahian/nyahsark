import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createLocalNativeApi} from '../../shared/dev-api.mjs';
import {createRosaryApi} from '../src/client.mjs';
import {createRosaryShell, TOTAL_BEADS} from '../src/shell.mjs';

async function live() {
  const api = await createLocalNativeApi();
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  const client = createRosaryApi({
    baseUrl: 'http://rosary.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init)),
    getSubject: () => session.getSession()?.subject
  });
  const shell = createRosaryShell({session, client});
  return {api, shell};
}

test('Rosary member prayer UI uses Worker sessions and never claims hardware', async () => {
  const {api, shell} = await live();
  try {
    assert.equal(shell.getView().phase, 'empty');
    shell.setDisplayName('Maria');
    const home = await shell.signIn();
    assert.equal(home.phase, 'success');
    assert.equal(home.account.storefront_inferred, false);
    assert.equal(home.hardware.available, false);
    shell.selectMystery('Luminous');
    const started = await shell.startPray();
    assert.equal(started.route, 'pray');
    assert.equal(started.prayer.mystery_set, 'LUMINOUS');
    assert.equal(started.prayer.illuminated, false);
    assert.equal(started.prayer.bead_index, 0);
    const advanced = await shell.advanceBead();
    assert.equal(advanced.prayer.bead_index, 1);
    for (let bead = advanced.prayer.bead_index; bead < TOTAL_BEADS; bead += 1) {
      await shell.advanceBead();
    }
    const completed = await shell.completePray();
    assert.equal(completed.phase, 'success');
    assert.equal(completed.prayer.status, 'COMPLETED');
    assert.equal(completed.hardware.lighting, false);
    const devices = shell.openDevices();
    assert.equal(devices.phase, 'empty');
    assert.match(devices.status, /hardware matrix/i);
  } finally {
    api.close();
  }
});
