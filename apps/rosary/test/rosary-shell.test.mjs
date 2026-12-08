import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createRosaryShell} from '../src/shell.mjs';

test('Rosary shell signs in locally, prays a decade, and keeps hardware unavailable', () => {
  const shell = createRosaryShell({
    session: createLocalSession({appId: 'rosary', storage: memoryStorage()})
  });
  shell.setDisplayName('Pat');
  const home = shell.signIn();
  assert.equal(home.session.stub, true);
  assert.equal(home.hardware.available, false);
  const pray = shell.openPray();
  assert.equal(pray.route, 'pray');
  shell.selectMystery('Luminous');
  for (let i = 0; i < 10; i += 1) shell.advanceBead();
  const done = shell.getView();
  assert.equal(done.mystery, 'Luminous');
  assert.equal(done.bead, 10);
  assert.equal(done.charged, false);
  assert.equal(done.live_email, false);
  assert.equal(done.app_store_submit, false);
  assert.equal(done.website_listed, false);
  assert.throws(() => shell.advanceBead(), /complete/);
  const devices = shell.openDevices();
  assert.match(devices.status, /hardware matrix/i);
});
