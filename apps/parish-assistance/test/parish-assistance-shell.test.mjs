import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createLocalNativeApi} from '../../shared/dev-api.mjs';
import {createParishAssistanceApi} from '../src/client.mjs';
import {createParishAssistanceShell} from '../src/shell.mjs';

async function live() {
  const api = await createLocalNativeApi();
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  const client = createParishAssistanceApi({
    baseUrl: 'http://parish.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init)),
    getSubject: () => session.getSession()?.subject
  });
  const shell = createParishAssistanceShell({session, client});
  return {api, shell};
}

test('Parish assistance minister queue assigns a priest and queues notices', async () => {
  const {api, shell} = await live();
  try {
    assert.equal(shell.getView().phase, 'empty');
    shell.setDisplayName('Pat');
    const home = await shell.signIn();
    assert.equal(home.emergency, false);
    assert.ok(home.categories.length >= 1);
    shell.openRequest();
    const blank = await shell.submitRequest();
    assert.equal(blank.phase, 'error');
    shell.setNotes('Homebound Communion when a minister is available.');
    const submitted = await shell.submitRequest();
    assert.equal(submitted.phase, 'success');
    assert.equal(submitted.requests[0].status, 'SUBMITTED');
    const emptyQueueBeforeAssign = await shell.openMinisterQueue();
    assert.ok(emptyQueueBeforeAssign.queue.open_requests.length >= 1);
    const assigned = await shell.assignOpen(emptyQueueBeforeAssign.queue.open_requests[0].request_id);
    assert.equal(assigned.phase, 'success');
    assert.ok(assigned.queue.proposed_assignments.length >= 1);
    const accepted = await shell.acceptAssignment(assigned.queue.proposed_assignments[0].assignment_id);
    assert.equal(accepted.phase, 'success');
    const notices = await shell.openNotices(submitted.requests[0].request_id);
    assert.equal(notices.route, 'notices');
    assert.ok(notices.selected.notices.some((item) => item.channel === 'IN_APP'));
    assert.ok(notices.selected.notices.some((item) => item.channel === 'EMAIL_QUEUED' && item.delivery_state === 'QUEUED'));
    assert.ok(notices.selected.status_events.some((item) => item.to_status === 'ASSIGNED'));
    assert.equal(notices.live_email, false);
    assert.equal(notices.emergency, false);
    const acceptedAssignment = notices.selected.assignments.find((item) => item.state === 'ACCEPTED');
    const proposed = await shell.proposeAppointment(notices.selected.request_id, acceptedAssignment.assignment_id);
    assert.equal(proposed.selected.appointments[0].state, 'PROPOSED');
    const confirmed = await shell.confirmAppointment(
      proposed.selected.appointments[0].appointment_id,
      notices.selected.request_id
    );
    assert.equal(confirmed.selected.appointments[0].state, 'CONFIRMED');
    assert.equal(confirmed.live_email, false);
  } finally {
    api.close();
  }
});

test('Parish assistance minister can decline a proposed assignment', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Pat');
    await shell.signIn();
    shell.openRequest();
    shell.setNotes('Hospital visit when a minister is available.');
    await shell.submitRequest();
    const queue = await shell.openMinisterQueue();
    const assigned = await shell.assignOpen(queue.queue.open_requests[0].request_id);
    const declined = await shell.rejectAssignment(assigned.queue.proposed_assignments[0].assignment_id);
    assert.equal(declined.queue.proposed_assignments.length, 0);
    assert.match(declined.status, /declined/i);
    assert.equal(declined.live_email, false);
  } finally {
    api.close();
  }
});
