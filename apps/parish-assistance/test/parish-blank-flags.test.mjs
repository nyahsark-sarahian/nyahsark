import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createParishAssistanceShell} from '../src/shell.mjs';

function parishSession() {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  return session;
}

function parishRow(state, phase, scheduler, extra = {}) {
  const row = {
    assignment_id: 'asg-aaaaaaaa',
    request_id: 'req-aaaaaaaa',
    state,
    assignment_phase: phase,
    faith_scope: 'CATHOLIC',
    live_email: false,
    emergency: false,
    in_service: false,
    full_notes: false,
    aid_promised: false,
    restricted_notes: true,
    notes_redacted: true
  };
  if (scheduler !== undefined) row.scheduler_active = scheduler;
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

function parishQueue(item) {
  return {proposed_assignments: [item], accepted_assignments: [], open_requests: []};
}

async function parishAssignCase(createdExtra = {}, queueExtra = {}, loadedExtra = {}) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async assign() { return parishRow('PROPOSED', 'PROPOSED', false, createdExtra); },
      async ministerQueue() { return parishQueue(parishRow('PROPOSED', 'PROPOSED', false, queueExtra)); },
      async getAssignment() { return parishRow('PROPOSED', 'PROPOSED', false, loadedExtra); }
    }
  });
  return shell.assignOpen('req-aaaaaaaa');
}

async function parishAcceptCase(decidedExtra = {}, loadedExtra = {}) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async decide() { return parishRow('ACCEPTED', 'ACTIVE', true, decidedExtra); },
      async ministerQueue() { return {proposed_assignments: [], accepted_assignments: [], open_requests: []}; },
      async getAssignment() { return parishRow('ACCEPTED', 'ACTIVE', true, loadedExtra); }
    }
  });
  return shell.acceptAssignment('asg-aaaaaaaa');
}

async function parishActivateCase(activatedExtra = {}, loadedExtra = {}) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async activateAssignment() { return parishRow('ACCEPTED', 'ACTIVE', true, activatedExtra); },
      async getAssignment() { return parishRow('ACCEPTED', 'ACTIVE', true, loadedExtra); },
      async ministerQueue() { return {proposed_assignments: [], accepted_assignments: [], open_requests: []}; }
    }
  });
  return shell.activateAssignment('asg-aaaaaaaa');
}

async function parishDeclineCase(decidedExtra = {}, loadedExtra = {}) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async decide() { return parishRow('REJECTED', 'REJECTED', false, decidedExtra); },
      async ministerQueue() { return parishQueue(parishRow('REJECTED', 'REJECTED', false)); },
      async getAssignment() { return parishRow('REJECTED', 'REJECTED', false, loadedExtra); }
    }
  });
  return shell.rejectAssignment('asg-aaaaaaaa');
}

function parishPreference(extra = {}) {
  const row = {
    account_subject: 'ada',
    language: 'en',
    notification_channel: 'IN_APP_QUEUED',
    large_text: true,
    high_contrast: true,
    reduce_motion: true,
    live_email: false,
    emergency: false,
    aid_promised: false,
    hebrew_yiddish_approved: false,
    module_admin_grant: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function parishSettingsCase(extra) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async savePreferences() { return parishPreference(extra); },
      async getPreferences() { return parishPreference(); }
    }
  });
  return shell.saveSettings();
}

function parishRequest(extra = {}) {
  const row = {
    request_id: 'req-aaaaaaaa',
    preferred_contact: 'IN_APP',
    contact_corrected: true,
    faith_scope: 'CATHOLIC',
    live_email: false,
    aid_promised: false,
    emergency: false,
    status: 'SUBMITTED'
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function parishContactCase(correctedExtra = {}, loadedExtra = {}) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async correctContact() { return parishRequest(correctedExtra); },
      async getRequest() { return parishRequest(loadedExtra); }
    }
  });
  return shell.correctContact('req-aaaaaaaa');
}

function parishTriage() {
  return {
    triage_request_id: 'tri-aaaaaaaa',
    status: 'SUBMITTED',
    safe_contact_preference: 'in-app',
    risk_screen: 'CLEAR',
    faith_scope: 'CATHOLIC',
    aid_promised: false,
    emergency: false,
    live_email: false,
    need_summary: 'A parish need.'
  };
}

function parishReferral(autonomous) {
  const row = {
    referral_id: 'ref-aaaaaaaa',
    triage_request_id: 'tri-aaaaaaaa',
    status: 'PENDING_CONSENT',
    faith_scope: 'CATHOLIC',
    aid_promised: false,
    emergency: false,
    live_email: false,
    autonomous: false
  };
  if (autonomous === 'OMIT') delete row.autonomous;
  else if (autonomous !== undefined) row.autonomous = autonomous;
  return row;
}

async function parishReferralCase(autonomous) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async submitTriage() { return parishTriage(); },
      async getTriage() { return parishTriage(); },
      async createReferral() { return parishReferral(autonomous); },
      async getReferral() { return parishReferral(false); }
    }
  });
  shell.setNotes('A parish need.');
  const submitted = await shell.submitTriage();
  if (submitted.phase !== 'success') return submitted;
  return shell.createReferral();
}

test('Parish queue refuses an empty restricted notes flag', async () => {
  const done = await parishAssignCase({}, {restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish queue refuses an empty redacted notes flag', async () => {
  const done = await parishAssignCase({}, {notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assign save refuses an empty restricted notes flag', async () => {
  const done = await parishAssignCase({restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assign save refuses an empty redacted notes flag', async () => {
  const done = await parishAssignCase({notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assign reload refuses an empty restricted notes flag', async () => {
  const done = await parishAssignCase({}, {}, {restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assign reload refuses an empty redacted notes flag', async () => {
  const done = await parishAssignCase({}, {}, {notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assign save keeps notes closed when the flags are omitted', async () => {
  const done = await parishAssignCase(
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT', scheduler_active: 'OMIT'},
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT', scheduler_active: 'OMIT'},
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT', scheduler_active: 'OMIT'}
  );
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
});

test('Parish assign save keeps the scheduler off when the flag stays false', async () => {
  const done = await parishAssignCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
});

test('Parish assign save refuses an empty scheduler flag', async () => {
  const done = await parishAssignCase({scheduler_active: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish accept save refuses an empty restricted notes flag', async () => {
  const done = await parishAcceptCase({restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish accept save refuses an empty redacted notes flag', async () => {
  const done = await parishAcceptCase({notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish accept reload refuses an empty restricted notes flag', async () => {
  const done = await parishAcceptCase({}, {restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish accept reload refuses an empty redacted notes flag', async () => {
  const done = await parishAcceptCase({}, {notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish accept save keeps notes closed when the flags are omitted', async () => {
  const done = await parishAcceptCase(
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT', scheduler_active: 'OMIT'},
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT', scheduler_active: 'OMIT'}
  );
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email stays queued/i);
});

test('Parish accept save refuses an empty scheduler flag', async () => {
  const done = await parishAcceptCase({scheduler_active: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish activate save refuses an empty restricted notes flag', async () => {
  const done = await parishActivateCase({restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish activate save refuses an empty redacted notes flag', async () => {
  const done = await parishActivateCase({notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish activate reload refuses an empty restricted notes flag', async () => {
  const done = await parishActivateCase({}, {restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish activate reload refuses an empty redacted notes flag', async () => {
  const done = await parishActivateCase({}, {notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish activate save keeps notes closed when the flags are omitted', async () => {
  const done = await parishActivateCase(
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT', scheduler_active: 'OMIT'},
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT', scheduler_active: 'OMIT'}
  );
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_SERVICE is not recorded/i);
});

test('Parish decline save refuses an empty restricted notes flag', async () => {
  const done = await parishDeclineCase({restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish decline save refuses an empty redacted notes flag', async () => {
  const done = await parishDeclineCase({notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish decline reload refuses an empty restricted notes flag', async () => {
  const done = await parishDeclineCase({}, {restricted_notes: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish decline reload refuses an empty redacted notes flag', async () => {
  const done = await parishDeclineCase({}, {notes_redacted: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish decline save keeps notes closed when the flags are omitted', async () => {
  const done = await parishDeclineCase(
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT'},
    {restricted_notes: 'OMIT', notes_redacted: 'OMIT'}
  );
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human routing/i);
});

test('Parish settings save refuses an empty large text flag', async () => {
  const done = await parishSettingsCase({large_text: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish settings save refuses an empty high contrast flag', async () => {
  const done = await parishSettingsCase({high_contrast: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish settings save refuses an empty reduce motion flag', async () => {
  const done = await parishSettingsCase({reduce_motion: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish settings save keeps email queued when the display flags are omitted', async () => {
  const done = await parishSettingsCase({large_text: 'OMIT', high_contrast: 'OMIT', reduce_motion: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

test('Parish settings save keeps email queued when the display flags stay on', async () => {
  const done = await parishSettingsCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

test('Parish contact save refuses an empty corrected flag', async () => {
  const done = await parishContactCase({contact_corrected: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish contact reload refuses an empty corrected flag', async () => {
  const done = await parishContactCase({}, {contact_corrected: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish contact save keeps the correction in-app when the flag stays true', async () => {
  const done = await parishContactCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected in-app/i);
  assert.match(done.status, /No live email/i);
});

test('Parish contact save keeps the correction in-app when the flag is omitted', async () => {
  const done = await parishContactCase({contact_corrected: 'OMIT'}, {contact_corrected: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

test('Parish referral save refuses an empty autonomous flag', async () => {
  const done = await parishReferralCase('');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish referral save keeps aid off when the autonomous flag stays false', async () => {
  const done = await parishReferralCase(false);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No aid promised/i);
});

test('Parish referral save keeps aid off when the autonomous flag is omitted', async () => {
  const done = await parishReferralCase('OMIT');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No aid promised/i);
});

function requestRow(extra = {}) {
  const row = {
    request_id: 'req-aaaaaaaa',
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    live_email: false,
    emergency: false,
    aid_promised: false,
    public_directory: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

function requestClient(extra) {
  return {
    async createRequest() { return requestRow(extra); },
    async listMine() { return {items: [], live_email: false, emergency: false, aid_promised: false}; },
    async getRequest() { return requestRow(); }
  };
}

async function submitRequestCase(extra) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: requestClient(extra)
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A parish visit.');
  return shell.submitRequest();
}

async function submitOnBehalfCase(extra) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: requestClient(extra)
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A household visit.');
  return shell.submitOnBehalf();
}

test('Parish request save refuses an empty status', async () => {
  const done = await submitRequestCase({status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish request save refuses an empty faith scope', async () => {
  const done = await submitRequestCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish on behalf save refuses an empty status', async () => {
  const done = await submitOnBehalfCase({status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish on behalf save refuses an empty faith scope', async () => {
  const done = await submitOnBehalfCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish request save keeps the request queued when the fields are omitted', async () => {
  const done = await submitRequestCase({status: 'OMIT', faith_scope: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human minister/i);
  assert.match(done.status, /Not emergency dispatch/i);
});

test('Parish on behalf save keeps the request queued when the fields are omitted', async () => {
  const done = await submitOnBehalfCase({status: 'OMIT', faith_scope: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /on behalf of another person/i);
  assert.match(done.status, /queued/i);
});

test('Parish request save keeps the request queued when the fields stay closed', async () => {
  const done = await submitRequestCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human minister/i);
  assert.match(done.status, /Not emergency dispatch/i);
});

test('Parish on behalf save keeps the request queued when the fields stay closed', async () => {
  const done = await submitOnBehalfCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /on behalf of another person/i);
  assert.match(done.status, /queued/i);
});

function reloadClient({listed, selected} = {}) {
  return {
    async createRequest() { return requestRow(); },
    async listMine() {
      return {
        items: listed === undefined ? [] : [requestRow(listed)],
        live_email: false,
        emergency: false,
        aid_promised: false
      };
    },
    async getRequest() { return requestRow(selected); }
  };
}

async function submitReloadCase(kind, fields) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: reloadClient(fields)
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes(kind === 'behalf' ? 'A household visit.' : 'A parish visit.');
  return kind === 'behalf' ? shell.submitOnBehalf() : shell.submitRequest();
}

test('Parish request list refuses an empty status', async () => {
  const done = await submitReloadCase('request', {listed: {status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish request list refuses an empty faith scope', async () => {
  const done = await submitReloadCase('request', {listed: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish request open refuses an empty status', async () => {
  const done = await submitReloadCase('request', {selected: {status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish request open refuses an empty faith scope', async () => {
  const done = await submitReloadCase('request', {selected: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish on behalf list refuses an empty status', async () => {
  const done = await submitReloadCase('behalf', {listed: {status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish on behalf list refuses an empty faith scope', async () => {
  const done = await submitReloadCase('behalf', {listed: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish on behalf open refuses an empty status', async () => {
  const done = await submitReloadCase('behalf', {selected: {status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish on behalf open refuses an empty faith scope', async () => {
  const done = await submitReloadCase('behalf', {selected: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish request reload keeps the request queued when the fields are omitted', async () => {
  const omitted = {status: 'OMIT', faith_scope: 'OMIT'};
  const done = await submitReloadCase('request', {listed: omitted, selected: omitted});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human minister/i);
  assert.match(done.status, /Not emergency dispatch/i);
});

test('Parish on behalf reload keeps the request queued when the fields are omitted', async () => {
  const omitted = {status: 'OMIT', faith_scope: 'OMIT'};
  const done = await submitReloadCase('behalf', {listed: omitted, selected: omitted});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /on behalf of another person/i);
  assert.match(done.status, /queued/i);
});

test('Parish request reload keeps the request queued when the fields stay closed', async () => {
  const done = await submitReloadCase('request', {listed: {}, selected: {}});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human minister/i);
  assert.match(done.status, /Not emergency dispatch/i);
});

test('Parish on behalf reload keeps the request queued when the fields stay closed', async () => {
  const done = await submitReloadCase('behalf', {listed: {}, selected: {}});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /on behalf of another person/i);
  assert.match(done.status, /queued/i);
});

function cancelReceipt(extra = {}) {
  const row = {
    request_id: 'req-aaaaaaaa',
    to_status: 'CANCELLED',
    faith_scope: 'CATHOLIC',
    from_status: 'SUBMITTED',
    live_email: false,
    emergency: false,
    aid_promised: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function cancelCase({recorded, event} = {}) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async recordStatus() { return cancelReceipt(recorded); },
      async listMine() { return {items: [], live_email: false, emergency: false, aid_promised: false}; },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      },
      async getStatusEvent() { return cancelReceipt({event_id: 'evt-aaaaaaaa', ...event}); }
    }
  });
  return shell.cancelRequest('req-aaaaaaaa');
}

test('Parish cancel refuses an empty receipt destination', async () => {
  const done = await cancelCase({recorded: {to_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish cancel refuses an empty receipt faith scope', async () => {
  const done = await cancelCase({recorded: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish cancel refuses an empty receipt prior status', async () => {
  const done = await cancelCase({recorded: {from_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish cancel refuses an empty event destination', async () => {
  const done = await cancelCase({recorded: {event_id: 'evt-aaaaaaaa'}, event: {to_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish cancel refuses an empty event faith scope', async () => {
  const done = await cancelCase({recorded: {event_id: 'evt-aaaaaaaa'}, event: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish cancel refuses an empty event prior status', async () => {
  const done = await cancelCase({recorded: {event_id: 'evt-aaaaaaaa'}, event: {from_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish cancel keeps the request cancelled when the fields are omitted', async () => {
  const omitted = {to_status: 'OMIT', faith_scope: 'OMIT', from_status: 'OMIT', event_id: 'evt-aaaaaaaa'};
  const done = await cancelCase({recorded: omitted, event: omitted});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.match(done.status, /No live email/i);
  assert.match(done.status, /queued/i);
});

for (const prior of ['SUBMITTED', 'ASSIGNED', 'SCHEDULED']) {
  test(`Parish cancel keeps ${prior} as a closed prior status`, async () => {
    const done = await cancelCase({
      recorded: {from_status: prior, event_id: 'evt-aaaaaaaa'},
      event: {from_status: prior}
    });
    assert.equal(done.phase, 'success');
    assert.match(done.status, /Request cancelled/i);
    assert.match(done.status, /No live email/i);
  });
}

function completeReceipt(extra = {}) {
  const row = {
    request_id: 'req-aaaaaaaa',
    to_status: 'COMPLETED',
    faith_scope: 'CATHOLIC',
    from_status: 'ASSIGNED',
    live_email: false,
    emergency: false,
    aid_promised: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function completeCase({recorded, event} = {}) {
  const shell = createParishAssistanceShell({
    session: parishSession(),
    client: {
      async recordStatus() { return completeReceipt(recorded); },
      async listMine() { return {items: [], live_email: false, emergency: false, aid_promised: false}; },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      },
      async getStatusEvent() { return completeReceipt({event_id: 'evt-aaaaaaaa', ...event}); }
    }
  });
  await shell.openRequestDetail('req-aaaaaaaa');
  return shell.completeRequest();
}

test('Parish complete refuses an empty receipt destination', async () => {
  const done = await completeCase({recorded: {to_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish complete refuses an empty receipt faith scope', async () => {
  const done = await completeCase({recorded: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish complete refuses an empty receipt prior status', async () => {
  const done = await completeCase({recorded: {from_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish complete refuses an empty event destination', async () => {
  const done = await completeCase({recorded: {event_id: 'evt-aaaaaaaa'}, event: {to_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish complete refuses an empty event faith scope', async () => {
  const done = await completeCase({recorded: {event_id: 'evt-aaaaaaaa'}, event: {faith_scope: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish complete refuses an empty event prior status', async () => {
  const done = await completeCase({recorded: {event_id: 'evt-aaaaaaaa'}, event: {from_status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish complete keeps the request completed when the fields are omitted', async () => {
  const omitted = {to_status: 'OMIT', faith_scope: 'OMIT', from_status: 'OMIT', event_id: 'evt-aaaaaaaa'};
  const done = await completeCase({recorded: omitted, event: omitted});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request completed/i);
  assert.match(done.status, /queued/i);
  assert.match(done.status, /No aid was promised/i);
});

for (const prior of ['ASSIGNED', 'SCHEDULED']) {
  test(`Parish complete keeps ${prior} as a closed prior status`, async () => {
    const done = await completeCase({
      recorded: {from_status: prior, event_id: 'evt-aaaaaaaa'},
      event: {from_status: prior}
    });
    assert.equal(done.phase, 'success');
    assert.match(done.status, /Request completed/i);
    assert.match(done.status, /No aid was promised/i);
  });
}
