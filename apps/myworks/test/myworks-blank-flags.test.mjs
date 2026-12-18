import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createMyWorksShell} from '../src/shell.mjs';

function myworksSession() {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  return session;
}

function withExtra(row, extra = {}) {
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

function testimonyRow(extra) {
  return withExtra({
    testimony_id: 'testimony-aaaaaaaa',
    dispatch: false,
    live_email: false,
    published: false,
    withdrawn: true
  }, extra);
}

async function withdrawCase(listExtra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async withdrawTestimony() { return testimonyRow(); },
      async getTestimony() { return testimonyRow(); },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: [testimonyRow(listExtra)]};
      }
    }
  });
  return shell.withdrawTestimony('testimony-aaaaaaaa');
}

function archiveRow(extra) {
  return withExtra({
    archive_id: 'archive-aaaaaaaa',
    testimony_id: 'testimony-aaaaaaaa',
    dispatch: false,
    live_email: false,
    published: false,
    consented_archive: true,
    archived: true,
    preserve_for_future: true
  }, extra);
}

async function archiveCase({archivedExtra, testimonyExtra, listExtra, itemExtra, loadedExtra, emptyItems} = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async archiveTestimony() { return archiveRow(archivedExtra); },
      async getTestimony() { return archiveRow(testimonyExtra); },
      async listArchives() {
        const listed = archiveRow(listExtra);
        listed.items = emptyItems ? [] : [archiveRow(itemExtra)];
        return listed;
      },
      async getArchive() { return archiveRow(loadedExtra); }
    }
  });
  return shell.archiveTestimony('testimony-aaaaaaaa');
}

function eventRow(subscribed, extra = {}) {
  const row = {
    event_id: 'event-aaaaaaaa',
    dispatch: false,
    live_email: false,
    post_type: 'EVENT'
  };
  if (subscribed !== 'OMIT') row.subscribed = subscribed;
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function subscribeCase(savedFlag, loadedFlag = 'OMIT') {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async subscribeEvent() { return eventRow(savedFlag); },
      async getEvent() { return eventRow(loadedFlag); }
    }
  });
  return shell.subscribeEvent('event-aaaaaaaa');
}

async function unsubscribeCase(savedFlag, loadedFlag = 'OMIT') {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async unsubscribeEvent() { return eventRow(savedFlag); },
      async getEvent() { return eventRow(loadedFlag); }
    }
  });
  return shell.unsubscribeEvent('event-aaaaaaaa');
}

function interviewRow(extra) {
  return withExtra({
    interview_id: 'interview-aaaaaaaa',
    dispatch: false,
    live_email: false,
    published: false,
    draft: true,
    contributor_approved: false,
    consent_recorded: true,
    biographical: true,
    status: 'DRAFT'
  }, extra);
}

async function interviewCase({createdExtra, listExtra, itemExtra, loadedExtra, emptyItems} = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async createInterview() { return interviewRow(createdExtra); },
      async listInterviews() {
        const listed = interviewRow(listExtra);
        listed.items = emptyItems ? [] : [interviewRow(itemExtra)];
        return listed;
      },
      async getInterview() { return interviewRow(loadedExtra); }
    }
  });
  return shell.submitInterview();
}

test('MyWorks testimony withdraw refuses an empty published flag', async () => {
  const done = await withdrawCase({published: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks testimony withdraw stays unpublished when the flag is omitted', async () => {
  const done = await withdrawCase({published: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /withdrawn/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks testimony withdraw stays unpublished when the flag stays false', async () => {
  const done = await withdrawCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /withdrawn/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks archive save refuses an empty preserve flag', async () => {
  const done = await archiveCase({archivedExtra: {preserve_for_future: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
});

test('MyWorks archive testimony refuses an empty preserve flag', async () => {
  const done = await archiveCase({testimonyExtra: {preserve_for_future: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
});

test('MyWorks archive list refuses an empty preserve flag', async () => {
  const done = await archiveCase({listExtra: {preserve_for_future: ''}, emptyItems: true});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
});

test('MyWorks archive item refuses an empty preserve flag', async () => {
  const done = await archiveCase({itemExtra: {preserve_for_future: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
});

test('MyWorks archive reload refuses an empty preserve flag', async () => {
  const done = await archiveCase({loadedExtra: {preserve_for_future: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
});

test('MyWorks archive save keeps the copy unpublished when preserve is omitted', async () => {
  const done = await archiveCase({
    archivedExtra: {preserve_for_future: 'OMIT'},
    testimonyExtra: {preserve_for_future: 'OMIT'},
    listExtra: {preserve_for_future: 'OMIT'},
    itemExtra: {preserve_for_future: 'OMIT'},
    loadedExtra: {preserve_for_future: 'OMIT'}
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks archive save keeps a consented copy when preserve stays true', async () => {
  const done = await archiveCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event subscribe refuses an empty subscribed flag', async () => {
  const done = await subscribeCase('');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event subscribe reload refuses an empty subscribed flag', async () => {
  const done = await subscribeCase('OMIT', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event subscribe stays off the live list when the flag is omitted', async () => {
  const done = await subscribeCase('OMIT', 'OMIT');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Not dispatched/i);
  assert.match(done.status, /No live email/i);
});

test('MyWorks event subscribe keeps the closed subscribed flag', async () => {
  const done = await subscribeCase(true, true);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event unsubscribe refuses an empty subscribed flag', async () => {
  const done = await unsubscribeCase('');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event unsubscribe reload refuses an empty subscribed flag', async () => {
  const done = await unsubscribeCase(false, '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event unsubscribe keeps the closed false flag', async () => {
  const done = await unsubscribeCase(false, false);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event unsubscribe keeps the flag when it is omitted', async () => {
  const done = await unsubscribeCase('OMIT', 'OMIT');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks interview save refuses an empty draft flag', async () => {
  const done = await interviewCase({createdExtra: {draft: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview save refuses an empty biographical flag', async () => {
  const done = await interviewCase({createdExtra: {biographical: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview list refuses an empty draft flag', async () => {
  const done = await interviewCase({listExtra: {draft: ''}, emptyItems: true});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview list refuses an empty consent flag', async () => {
  const done = await interviewCase({listExtra: {consent_recorded: ''}, emptyItems: true});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /without consent/i);
});

test('MyWorks interview item refuses an empty draft flag', async () => {
  const done = await interviewCase({itemExtra: {draft: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview item refuses an empty biographical flag', async () => {
  const done = await interviewCase({itemExtra: {biographical: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview reload refuses an empty draft flag', async () => {
  const done = await interviewCase({loadedExtra: {draft: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview reload refuses an empty biographical flag', async () => {
  const done = await interviewCase({loadedExtra: {biographical: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview save stays unpublished when the flags are omitted', async () => {
  const omitted = {draft: 'OMIT', biographical: 'OMIT', status: 'OMIT'};
  const done = await interviewCase({
    createdExtra: omitted,
    listExtra: omitted,
    loadedExtra: omitted,
    emptyItems: true
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unpublished/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks interview save stays unpublished when the draft flags stay true', async () => {
  const done = await interviewCase({emptyItems: true});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unpublished/i);
  assert.match(done.status, /Not dispatched/i);
});

function charityHandoffRow(extra = {}) {
  const row = {
    charity_id: 'charity-aaaaaaaa',
    status: 'INTENT_RECORDED',
    visibility: 'NAMED',
    faith_scope: 'CATHOLIC',
    cadence: 'ONE_TIME',
    currency_code: 'USD',
    charity_handoff: true,
    charged: false,
    payment_attempted: false,
    commerce_checkout: false,
    live_email: false,
    dispatch: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function charityHandoffCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async createCharityIntent() { return charityHandoffRow(extra); },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() { return charityHandoffRow(); }
    }
  });
  return shell.submitCharityIntent();
}

test('MyWorks charity handoff refuses an empty faith scope', async () => {
  const done = await charityHandoffCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'donation');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks charity handoff refuses an empty visibility', async () => {
  const done = await charityHandoffCase({visibility: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks charity handoff refuses an empty cadence', async () => {
  const done = await charityHandoffCase({cadence: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks charity handoff refuses an empty status', async () => {
  const done = await charityHandoffCase({status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks charity handoff refuses an empty currency code', async () => {
  const done = await charityHandoffCase({currency_code: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks charity handoff keeps an uncharged handoff when the fields are omitted', async () => {
  const done = await charityHandoffCase({
    faith_scope: 'OMIT',
    visibility: 'OMIT',
    cadence: 'OMIT',
    status: 'OMIT',
    currency_code: 'OMIT'
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No payment instrument is stored/i);
});

test('MyWorks charity handoff keeps an uncharged handoff when the fields stay closed', async () => {
  const done = await charityHandoffCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No payment instrument is stored/i);
});

function signupRow(status, extra = {}) {
  const row = {
    signup_id: 'signup-aaaaaaaa',
    dispatch: false,
    live_email: false,
    served: false,
    faith_scope: 'CATHOLIC',
    human_confirmed: status === 'CONFIRMED'
  };
  if (status !== 'OMIT') row.status = status;
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function cancelSignupCase(status, extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async cancelSignup() { return signupRow(status, extra); },
      async getSignup() { return signupRow('CANCELLED', {human_confirmed: false}); }
    }
  });
  return shell.cancelSignup('signup-aaaaaaaa');
}

async function confirmSignupCase(status, extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async confirmSignup() { return signupRow(status, extra); },
      async getSignup() { return signupRow('CONFIRMED', {human_confirmed: true}); }
    }
  });
  return shell.confirmSignup('signup-aaaaaaaa');
}

function laySettingsRow(extra = {}) {
  const row = {
    profile_id: 'profile-aaaaaaaa',
    preferred_language: 'en',
    faith_scope: 'CATHOLIC',
    status: 'ACTIVE',
    privacy_level: 'PRIVATE',
    large_text: true,
    high_contrast: true,
    reduce_motion: true,
    live_email: false,
    dispatch: false,
    hebrew_yiddish_approved: false,
    pwa_installed: false,
    clergy_profile_inferred: false,
    shopping_grant: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function laySettingsCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async saveSettings() { return laySettingsRow(extra); },
      async getSettings() { return laySettingsRow(); }
    }
  });
  return shell.saveSettings();
}

test('MyWorks signup cancel refuses an empty status', async () => {
  const done = await cancelSignupCase('');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup cancel refuses an empty faith scope', async () => {
  const done = await cancelSignupCase('CANCELLED', {faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup cancel stays cancelled when the fields are omitted', async () => {
  const done = await cancelSignupCase('OMIT', {faith_scope: 'OMIT', human_confirmed: false});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /cancelled/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks signup confirm refuses an empty status', async () => {
  const done = await confirmSignupCase('', {human_confirmed: true});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup confirm refuses an empty faith scope', async () => {
  const done = await confirmSignupCase('CONFIRMED', {faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup confirm stays confirmed when the fields are omitted', async () => {
  const done = await confirmSignupCase('OMIT', {faith_scope: 'OMIT', human_confirmed: true});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks settings save refuses an empty language', async () => {
  const done = await laySettingsCase({preferred_language: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks settings save refuses an empty faith scope', async () => {
  const done = await laySettingsCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks settings save refuses an empty profile status', async () => {
  const done = await laySettingsCase({status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks settings save keeps email off when the fields are omitted', async () => {
  const done = await laySettingsCase({
    preferred_language: 'OMIT',
    faith_scope: 'OMIT',
    status: 'OMIT'
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

function questionShapeRow(extra = {}) {
  const row = {
    question_id: 'question-aaaaaaaa',
    autonomous_answer: false,
    dispatch: false,
    live_email: false,
    human_review: true,
    faith_scope: 'CATHOLIC',
    theological_question: true,
    safety_review: true,
    privacy_scope: 'PARISH_MODERATED',
    moderation_state: 'PENDING_REVIEW',
    review_state: 'SUBMITTED',
    delivered: false,
    consent_recorded: true
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function questionShapeCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async createQuestion() { return questionShapeRow(extra); },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: []
        };
      },
      async getQuestion() { return questionShapeRow(); }
    }
  });
  shell.setQuestionText('A parish question.');
  return shell.submitQuestion();
}

test('MyWorks question shape refuses an empty faith scope', async () => {
  const done = await questionShapeCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'question');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question shape refuses an empty privacy scope', async () => {
  const done = await questionShapeCase({privacy_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question shape refuses an empty moderation state', async () => {
  const done = await questionShapeCase({moderation_state: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question shape refuses an empty review state', async () => {
  const done = await questionShapeCase({review_state: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question shape keeps human review when the fields are omitted', async () => {
  const done = await questionShapeCase({
    faith_scope: 'OMIT',
    privacy_scope: 'OMIT',
    moderation_state: 'OMIT',
    review_state: 'OMIT'
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human review/i);
  assert.match(done.status, /No autonomous answer/i);
});

test('MyWorks question shape keeps human review when the fields stay closed', async () => {
  const done = await questionShapeCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /queued for human review/i);
  assert.match(done.status, /No autonomous answer/i);
});

function pastoralRow(extra = {}) {
  const row = {
    request_id: 'req-aaaaaaaa',
    status: 'SUBMITTED',
    routing: 'HUMAN',
    faith_scope: 'CATHOLIC',
    dispatch: false,
    live_email: false,
    immediate_availability_promised: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function pastoralCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async createRequest() { return pastoralRow(extra); },
      async listRequests() { return {items: [], dispatch: false, live_email: false}; },
      async getRequest() { return pastoralRow(); }
    }
  });
  shell.setNotes('A parish visit.');
  shell.openRequest();
  return shell.submitRequest();
}

test('MyWorks pastoral save refuses an empty faith scope', async () => {
  const done = await pastoralCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'request');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks pastoral save refuses an empty status', async () => {
  const done = await pastoralCase({status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks pastoral save refuses an empty routing', async () => {
  const done = await pastoralCase({routing: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks pastoral save keeps human routing when the fields are omitted', async () => {
  const done = await pastoralCase({
    faith_scope: 'OMIT',
    status: 'OMIT',
    routing: 'OMIT'
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human priest routing/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks pastoral save keeps human routing when the fields stay closed', async () => {
  const done = await pastoralCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human priest routing/i);
  assert.match(done.status, /Not dispatched/i);
});

function signInProfile(extra = {}) {
  const row = {
    profile_id: 'profile-aaaaaaaa',
    privacy_level: 'PRIVATE',
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    preferred_language: 'en',
    dispatch: false,
    live_email: false,
    storefront_inferred: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function signInCase(createdExtra, loadedExtra = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async createProfile() { return signInProfile(createdExtra); },
      async getProfile() { return signInProfile(loadedExtra); }
    }
  });
  return shell.signIn();
}

test('MyWorks sign in refuses an empty created privacy level', async () => {
  const done = await signInCase({privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks sign in refuses an empty created status', async () => {
  const done = await signInCase({status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks sign in refuses an empty created faith scope', async () => {
  const done = await signInCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks sign in refuses an empty created language', async () => {
  const done = await signInCase({preferred_language: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks sign in refuses an empty reloaded privacy level', async () => {
  const done = await signInCase({}, {privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks sign in refuses an empty reloaded status', async () => {
  const done = await signInCase({}, {status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks sign in refuses an empty reloaded faith scope', async () => {
  const done = await signInCase({}, {faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks sign in refuses an empty reloaded language', async () => {
  const done = await signInCase({}, {preferred_language: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks sign in keeps the profile private when the fields are omitted', async () => {
  const omitted = {
    privacy_level: 'OMIT',
    status: 'OMIT',
    faith_scope: 'OMIT',
    preferred_language: 'OMIT'
  };
  const done = await signInCase(omitted, omitted);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Personal workspace selected/i);
});

test('MyWorks sign in keeps the profile private when the fields stay closed', async () => {
  const done = await signInCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Personal workspace selected/i);
  assert.match(done.status, /grant/i);
});

function privateProfile(extra = {}) {
  const row = {
    profile_id: 'profile-aaaaaaaa',
    privacy_level: 'PRIVATE',
    dispatch: false,
    storefront_inferred: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function refreshProfileCase(loadedExtra, reloadedExtra = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async me() { return privateProfile(loadedExtra); },
      async getProfile() { return privateProfile(reloadedExtra); }
    }
  });
  return shell.refreshProfile();
}

async function openProfileCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async getProfile() { return privateProfile(extra); }
    }
  });
  return shell.openProfile('profile-aaaaaaaa');
}

test('MyWorks profile refresh refuses an empty loaded privacy level', async () => {
  const done = await refreshProfileCase({privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks profile refresh refuses an empty reloaded privacy level', async () => {
  const done = await refreshProfileCase({}, {privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks profile open refuses an empty privacy level', async () => {
  const done = await openProfileCase({privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'profile');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks profile refresh keeps the profile private when privacy is omitted', async () => {
  const done = await refreshProfileCase({privacy_level: 'OMIT'}, {privacy_level: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Lay Catholic profile/i);
  assert.match(done.status, /No dispatch/i);
});

test('MyWorks profile open keeps the profile private when privacy is omitted', async () => {
  const done = await openProfileCase({privacy_level: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Lay Catholic profile/i);
  assert.match(done.status, /No dispatch/i);
});

test('MyWorks profile refresh keeps the profile private when privacy stays closed', async () => {
  const done = await refreshProfileCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Lay Catholic profile/i);
  assert.match(done.status, /No dispatch/i);
});

test('MyWorks profile open keeps the profile private when privacy stays closed', async () => {
  const done = await openProfileCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Lay Catholic profile/i);
  assert.match(done.status, /No dispatch/i);
});

function closedSettings(extra = {}) {
  const row = {
    profile_id: 'profile-aaaaaaaa',
    privacy_level: 'PRIVATE',
    preferred_language: 'en',
    faith_scope: 'CATHOLIC',
    status: 'ACTIVE',
    large_text: true,
    high_contrast: true,
    reduce_motion: true,
    dispatch: false,
    live_email: false,
    hebrew_yiddish_approved: false,
    pwa_installed: false,
    clergy_profile_inferred: false,
    shopping_grant: false,
    storefront_inferred: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function openSettingsCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async getSettings() { return closedSettings(extra); }
    }
  });
  return shell.openSettings();
}

async function saveSettingsCase(reloadedExtra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async saveSettings() { return closedSettings(); },
      async getSettings() { return closedSettings(reloadedExtra); }
    }
  });
  return shell.saveSettings();
}

async function refreshHomeCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async me() { return closedSettings(extra); },
      async listRequests() { return {items: [], dispatch: false, live_email: false}; }
    }
  });
  return shell.refreshHome();
}

test('MyWorks settings open refuses an empty privacy level', async () => {
  const done = await openSettingsCase({privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'settings');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks settings reload refuses an empty privacy level', async () => {
  const done = await saveSettingsCase({privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks home refresh refuses an empty privacy level', async () => {
  const done = await refreshHomeCase({privacy_level: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'home');
  assert.match(done.error, /public lay profile/i);
});

test('MyWorks settings open keeps the profile private when privacy is omitted', async () => {
  const done = await openSettingsCase({privacy_level: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
  assert.match(done.status, /unapproved/i);
});

test('MyWorks settings reload keeps the profile private when privacy is omitted', async () => {
  const done = await saveSettingsCase({privacy_level: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
  assert.match(done.status, /No live email/i);
});

test('MyWorks home refresh keeps the profile private when privacy is omitted', async () => {
  const done = await refreshHomeCase({privacy_level: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Lay Catholic profile/i);
  assert.match(done.status, /No dispatch/i);
});

test('MyWorks settings open keeps the profile private when privacy stays closed', async () => {
  const done = await openSettingsCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
});

test('MyWorks settings reload keeps the profile private when privacy stays closed', async () => {
  const done = await saveSettingsCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
  assert.match(done.status, /No live email/i);
});

test('MyWorks home refresh keeps the profile private when privacy stays closed', async () => {
  const done = await refreshHomeCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Lay Catholic profile/i);
  assert.match(done.status, /No dispatch/i);
});

function behalfRow(extra = {}) {
  const row = {
    request_id: 'req-aaaaaaaa',
    category: 'HOMEBOUND_COMMUNION',
    status: 'SUBMITTED',
    routing: 'HUMAN',
    dispatch: false,
    live_email: false,
    immediate_availability_promised: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function behalfCase({created, matched, selected} = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async createRequest() { return behalfRow(created); },
      async listRequests() {
        return {
          items: matched === undefined ? [] : [behalfRow(matched)],
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() { return behalfRow(selected); }
    }
  });
  shell.setNotes('A household visit.');
  return shell.submitOnBehalf();
}

test('MyWorks on behalf save refuses an empty created category', async () => {
  const done = await behalfCase({created: {category: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks on behalf save refuses an empty matched category', async () => {
  const done = await behalfCase({matched: {category: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks on behalf save refuses an empty opened category', async () => {
  const done = await behalfCase({selected: {category: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks on behalf save keeps human routing when the category is omitted', async () => {
  const done = await behalfCase({
    created: {category: 'OMIT'},
    matched: {category: 'OMIT'},
    selected: {category: 'OMIT'}
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /on behalf of another person/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks on behalf save keeps human routing when the category stays closed', async () => {
  const done = await behalfCase({matched: {}});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /on behalf of another person/i);
  assert.match(done.status, /Not dispatched/i);
});

function opportunitySignupRow(extra = {}) {
  const row = {
    signup_id: 'signup-aaaaaaaa',
    status: 'REQUESTED',
    faith_scope: 'CATHOLIC',
    served: false,
    human_confirmed: false,
    dispatch: false,
    live_email: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function opportunitySignupCase(createdExtra, loadedExtra = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async signupOpportunity() { return opportunitySignupRow(createdExtra); },
      async listOpportunities() { return {items: [], dispatch: false, live_email: false, served: false, human_confirmed: false}; },
      async getOpportunity() { return {dispatch: false, live_email: false}; },
      async getSignup() { return opportunitySignupRow(loadedExtra); }
    }
  });
  return shell.signupOpportunity('opp-aaaaaaaa');
}

test('MyWorks opportunity signup refuses an empty created status', async () => {
  const done = await opportunitySignupCase({status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks opportunity signup refuses an empty created faith scope', async () => {
  const done = await opportunitySignupCase({faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks opportunity signup refuses an empty reloaded status', async () => {
  const done = await opportunitySignupCase({}, {status: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks opportunity signup refuses an empty reloaded faith scope', async () => {
  const done = await opportunitySignupCase({}, {faith_scope: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks opportunity signup keeps the request unconfirmed when the fields are omitted', async () => {
  const omitted = {status: 'OMIT', faith_scope: 'OMIT'};
  const done = await opportunitySignupCase(omitted, omitted);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /signup requested/i);
  assert.match(done.status, /human still reviews/i);
});

test('MyWorks opportunity signup keeps the request unconfirmed when the fields stay closed', async () => {
  const done = await opportunitySignupCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /signup requested/i);
  assert.match(done.status, /human still reviews/i);
});

function intentionRow(extra = {}) {
  const row = {
    intention_id: 'intention-aaaaaaaa',
    privacy_scope: 'PRIVATE',
    dispatch: false,
    live_email: false
  };
  for (const [key, value] of Object.entries(extra)) {
    if (value === 'OMIT') delete row[key];
    else row[key] = value;
  }
  return row;
}

async function intentionListCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async listIntentions() { return {items: [intentionRow(extra)], dispatch: false, live_email: false}; }
    }
  });
  return shell.openIntentions();
}

async function intentionOpenCase(extra) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async getIntention() { return intentionRow(extra); }
    }
  });
  return shell.openIntention('intention-aaaaaaaa');
}

test('MyWorks intention list refuses an empty privacy scope', async () => {
  const done = await intentionListCase({privacy_scope: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'intentions');
  assert.match(done.error, /public prayer intention/i);
});

test('MyWorks intention open refuses an empty privacy scope', async () => {
  const done = await intentionOpenCase({privacy_scope: ''});
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'intention');
  assert.match(done.error, /public prayer intention/i);
});

test('MyWorks intention list keeps the intention private when privacy is omitted', async () => {
  const done = await intentionListCase({privacy_scope: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private prayer intentions/i);
  assert.match(done.status, /No live email/i);
});

test('MyWorks intention open keeps the intention private when privacy is omitted', async () => {
  const done = await intentionOpenCase({privacy_scope: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private prayer intention/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks intention list keeps the intention private when privacy stays closed', async () => {
  const done = await intentionListCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private prayer intentions/i);
  assert.match(done.status, /No live email/i);
});

test('MyWorks intention open keeps the intention private when privacy stays closed', async () => {
  const done = await intentionOpenCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private prayer intention/i);
  assert.match(done.status, /Not dispatched/i);
});

async function subscribeEventCase(actionExtra, loadedExtra = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async subscribeEvent() { return eventRow(true, actionExtra); },
      async getEvent() { return eventRow(true, loadedExtra); }
    }
  });
  return shell.subscribeEvent('event-aaaaaaaa');
}

async function unsubscribeEventCase(actionExtra, loadedExtra = {}) {
  const shell = createMyWorksShell({
    session: myworksSession(),
    client: {
      async unsubscribeEvent() { return eventRow(false, actionExtra); },
      async getEvent() { return eventRow(false, loadedExtra); }
    }
  });
  return shell.unsubscribeEvent('event-aaaaaaaa');
}

test('MyWorks event subscribe refuses an empty action post type', async () => {
  const done = await subscribeEventCase({post_type: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event subscribe refuses an empty reloaded post type', async () => {
  const done = await subscribeEventCase({}, {post_type: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event unsubscribe refuses an empty action post type', async () => {
  const done = await unsubscribeEventCase({post_type: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event unsubscribe refuses an empty reloaded post type', async () => {
  const done = await unsubscribeEventCase({}, {post_type: ''});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event subscribe keeps the subscription in app when the post type is omitted', async () => {
  const done = await subscribeEventCase({post_type: 'OMIT'}, {post_type: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.match(done.status, /No live email/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event unsubscribe keeps the removal in app when the post type is omitted', async () => {
  const done = await unsubscribeEventCase({post_type: 'OMIT'}, {post_type: 'OMIT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.match(done.status, /No live email/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event subscribe keeps an event in app when the post type stays closed', async () => {
  const done = await subscribeEventCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event subscribe keeps an announcement in app when the post type stays closed', async () => {
  const done = await subscribeEventCase({post_type: 'ANNOUNCEMENT'}, {post_type: 'ANNOUNCEMENT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event unsubscribe keeps an event in app when the post type stays closed', async () => {
  const done = await unsubscribeEventCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks event unsubscribe keeps an announcement in app when the post type stays closed', async () => {
  const done = await unsubscribeEventCase({post_type: 'ANNOUNCEMENT'}, {post_type: 'ANNOUNCEMENT'});
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks interview save refuses an empty status', async () => {
  const done = await interviewCase({createdExtra: {status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview item refuses an empty status', async () => {
  const done = await interviewCase({itemExtra: {status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview reload refuses an empty status', async () => {
  const done = await interviewCase({loadedExtra: {status: ''}});
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview save stays unpublished when the status is omitted', async () => {
  const omitted = {status: 'OMIT'};
  const done = await interviewCase({
    createdExtra: omitted,
    itemExtra: omitted,
    loadedExtra: omitted
  });
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unpublished/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks interview save stays unpublished when the status stays draft', async () => {
  const done = await interviewCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unpublished/i);
  assert.match(done.status, /Not dispatched/i);
});
