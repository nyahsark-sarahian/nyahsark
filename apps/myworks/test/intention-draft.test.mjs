import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createMyWorksShell} from '../src/shell.mjs';
import {
  INTENTION_AUDIENCES,
  INTENTION_AUDIENCE_CONSENT_VERSION,
  INTENTION_FIXTURE_VERSION,
  createIntentionDraftAdapter
} from '../src/intention-draft.mjs';

function deferred() {
  let resolve;
  const promise = new Promise((ok) => { resolve = ok; });
  return {promise, resolve};
}

function fillPrivate(adapter, text = 'For patience and peace in our family this week') {
  adapter.setText(text);
  adapter.openVisibility();
  adapter.setAudience('PRIVATE');
  adapter.setAudienceUnderstood(true);
}

test('T-MW-03: intention fixture starts private and hard-disables every authoritative effect', () => {
  const adapter = createIntentionDraftAdapter();
  const state = adapter.getState();
  assert.equal(state.fixtureVersion, INTENTION_FIXTURE_VERSION);
  assert.equal(state.consentVersion, INTENTION_AUDIENCE_CONSENT_VERSION);
  assert.equal(state.draft.audience, 'PRIVATE');
  assert.deepEqual(INTENTION_AUDIENCES.map((item) => item.id), ['PRIVATE', 'GROUP_REVIEW', 'PUBLIC_REVIEW']);
  assert.equal(state.capabilities.durableStorage, false);
  assert.equal(state.capabilities.backendMutation, false);
  assert.equal(state.capabilities.networkRequired, false);
  assert.equal(state.capabilities.notificationScheduled, false);
  assert.equal(state.capabilities.groupGrantAvailable, false);
  assert.equal(state.capabilities.moderationAvailable, false);
  assert.equal(state.capabilities.publicationAvailable, false);
  assert.equal(state.capabilities.sharedFeedAvailable, false);
});

test('T-MW-03: intention text is bounded and audience acknowledgement is explicit', async () => {
  const adapter = createIntentionDraftAdapter();
  const missing = adapter.openVisibility();
  assert.equal(missing.phase, 'error');
  assert.match(missing.message, /at least 4/i);

  adapter.setText('abc');
  assert.match(adapter.openVisibility().message, /at least 4/i);
  adapter.setText('A private prayer intention');
  adapter.openVisibility();
  adapter.setAudience('PUBLIC_REVIEW');
  const unconfirmed = await adapter.review();
  assert.equal(unconfirmed.phase, 'error');
  assert.match(unconfirmed.message, /does not share or publish/i);
});

test('T-MW-03: text and display-name changes revoke a prior audience acknowledgement', async () => {
  const adapter = createIntentionDraftAdapter();
  fillPrivate(adapter);
  assert.equal(adapter.getState().draft.audienceUnderstood, true);

  const changedText = adapter.setText('For patience, peace and renewed hope in our family');
  assert.equal(changedText.draft.audienceUnderstood, false);
  assert.equal((await adapter.review()).phase, 'error');

  adapter.setAudienceUnderstood(true);
  const changedName = adapter.setDisplayNameRequested(true);
  assert.equal(changedName.draft.audienceUnderstood, false);
  assert.equal((await adapter.review()).phase, 'error');
});

test('T-MW-03: group and public audience choices remain effectively private and unsubmitted', async () => {
  const adapter = createIntentionDraftAdapter();
  adapter.setText('For steadiness while serving our neighbors');
  adapter.openVisibility();
  adapter.setAudience('GROUP_REVIEW');
  adapter.setDisplayNameRequested(true);
  adapter.setAudienceUnderstood(true);
  const reviewed = await adapter.review();
  assert.equal(reviewed.phase, 'success');
  assert.equal(reviewed.draft.reviewedDraft.requestedAudience, 'GROUP_REVIEW');
  assert.equal(reviewed.draft.reviewedDraft.effectiveVisibility, 'PRIVATE');
  assert.equal(reviewed.draft.reviewedDraft.displayNameRequested, true);
  assert.equal(reviewed.draft.reviewedDraft.submitted, false);
  assert.equal(reviewed.draft.reviewedDraft.published, false);
  assert.equal(reviewed.draft.reviewedDraft.sharedFeedIncluded, false);
});

test('T-MW-03: future non-private consideration rejects contact and protected pastoral details', async () => {
  const adapter = createIntentionDraftAdapter();
  adapter.setText('Please pray with me; contact me at private@example.test for details');
  adapter.openVisibility();
  adapter.setAudience('PUBLIC_REVIEW');
  adapter.setAudienceUnderstood(true);
  const denied = await adapter.review();
  assert.equal(denied.phase, 'denied');
  assert.match(denied.message, /contact.*confession.*medical-record.*safeguarding/i);
  assert.equal(denied.draft.reviewedDraft, null);
  assert.equal(denied.capabilities.publicationAvailable, false);
});

test('T-MW-03: local review exposes loading before producing a non-submitted snapshot', async () => {
  const pending = deferred();
  const adapter = createIntentionDraftAdapter({waitForReview: () => pending.promise});
  fillPrivate(adapter);
  const reviewing = adapter.review();
  assert.equal(adapter.getState().phase, 'loading');
  assert.equal(adapter.getState().draft.reviewedDraft, null);
  pending.resolve();
  const reviewed = await reviewing;
  assert.equal(reviewed.phase, 'success');
  assert.equal(reviewed.draft.reviewedDraft.effectiveVisibility, 'PRIVATE');
  assert.equal(reviewed.draft.reviewedDraft.submitted, false);
});

test('T-MW-03: a pending review cannot cross a reset into a later private draft', async () => {
  const pending = deferred();
  const adapter = createIntentionDraftAdapter({waitForReview: () => pending.promise});
  fillPrivate(adapter, 'First-session prayer that must be cleared');
  const firstReview = adapter.review();
  assert.equal(adapter.getState().phase, 'loading');

  adapter.reset();
  fillPrivate(adapter, 'Second-session prayer that must not inherit review');
  pending.resolve();
  const staleResult = await firstReview;
  assert.equal(staleResult.draft.text, 'Second-session prayer that must not inherit review');
  assert.equal(staleResult.draft.reviewedDraft, null);
  assert.notEqual(staleResult.phase, 'success');
});

test('T-MW-03: session save is idempotent and conflicting replay is rejected', async () => {
  const adapter = createIntentionDraftAdapter();
  fillPrivate(adapter);
  await adapter.review();
  const first = adapter.save('mw-intention-save-0001');
  assert.equal(first.items.length, 1);
  assert.equal(first.items[0].revision, 1);
  const duplicate = adapter.save('mw-intention-save-0001');
  assert.equal(duplicate.items.length, 1);
  assert.equal(duplicate.items[0].revision, 1);

  adapter.start(first.items[0].localId);
  adapter.setText('For renewed patience, hope and peace in our family');
  adapter.openVisibility();
  adapter.setAudienceUnderstood(true);
  await adapter.review();
  assert.throws(() => adapter.save('mw-intention-save-0001'), /conflicts with different settings/i);
});

test('T-MW-03: a completed review is consumed and cannot save twice under a fresh key', async () => {
  const adapter = createIntentionDraftAdapter();
  fillPrivate(adapter);
  await adapter.review();
  const first = adapter.save('mw-intention-save-0006');
  assert.equal(first.items[0].revision, 1);
  assert.equal(first.draft.reviewedDraft, null);
  assert.equal(first.saveResult.operationId, 'mw-intention-save-0006');

  assert.throws(
    () => adapter.save('mw-intention-save-0007'),
    /Review this intention before saving/i
  );
  const replay = adapter.save('mw-intention-save-0006');
  assert.equal(replay.items[0].revision, 1);
  assert.equal(replay.saveResult.operationId, 'mw-intention-save-0006');
  assert.equal(replay.saveResult.revision, 1);
});

test('T-MW-03: saved session item is private, excluded from feeds and has no reminder', async () => {
  const adapter = createIntentionDraftAdapter();
  fillPrivate(adapter);
  await adapter.review();
  const saved = adapter.save('mw-intention-save-0002');
  assert.equal(saved.phase, 'success');
  assert.equal(saved.items[0].effectiveVisibility, 'PRIVATE');
  assert.equal(saved.items[0].submitted, false);
  assert.equal(saved.items[0].published, false);
  assert.equal(saved.items[0].durableStorage, false);
  assert.equal(saved.items[0].sharedFeedIncluded, false);
  assert.equal(saved.items[0].reminderScheduled, false);
});

test('T-MW-03: editing requires audience reconfirmation and increments only the local revision', async () => {
  const adapter = createIntentionDraftAdapter();
  fillPrivate(adapter);
  await adapter.review();
  const saved = adapter.save('mw-intention-save-0003');
  const localId = saved.items[0].localId;
  const editing = adapter.start(localId);
  assert.equal(editing.draft.audienceUnderstood, false);
  adapter.setText('For patience, peace and faithful service in our family');
  adapter.openVisibility();
  adapter.setAudienceUnderstood(true);
  await adapter.review();
  const updated = adapter.save('mw-intention-save-0004');
  assert.equal(updated.items.length, 1);
  assert.equal(updated.items[0].localId, localId);
  assert.equal(updated.items[0].revision, 2);
  assert.equal(updated.items[0].effectiveVisibility, 'PRIVATE');
});

test('T-MW-03: withdrawal is a two-step local clear and never claims a server action', async () => {
  const adapter = createIntentionDraftAdapter();
  const clearedText = 'Sensitive prayer that should be cleared from app memory';
  fillPrivate(adapter, clearedText);
  await adapter.review();
  const saved = adapter.save('mw-intention-save-0005');
  const localId = saved.items[0].localId;
  adapter.open(localId);
  const requested = adapter.requestWithdrawal(localId);
  assert.equal(requested.withdrawalPendingId, localId);
  const kept = adapter.cancelWithdrawal();
  assert.equal(kept.items.length, 1);
  assert.equal(kept.withdrawalPendingId, null);
  adapter.requestWithdrawal(localId);
  const cleared = adapter.confirmWithdrawal();
  assert.equal(cleared.items.length, 0);
  assert.equal(cleared.selectedItem, null);
  assert.equal(cleared.saveResult, null);
  assert.equal(JSON.stringify(cleared).includes(clearedText), false);
  assert.throws(
    () => adapter.save('mw-intention-save-0005'),
    /Review this intention before saving/i
  );
  assert.match(cleared.message, /No server withdrawal or publication action occurred/i);
});

test('T-MW-03: bounded-list eviction purges the removed intention and its operation replay', async () => {
  const adapter = createIntentionDraftAdapter();
  let firstId;
  let firstText;
  for (let index = 0; index < 11; index += 1) {
    const text = `Private prayer number ${index} with enough detail`;
    adapter.start();
    fillPrivate(adapter, text);
    await adapter.review();
    const operationId = `mw-intention-capacity-${String(index).padStart(4, '0')}`;
    const saved = adapter.save(operationId);
    if (index === 0) {
      firstId = saved.selectedItem.localId;
      firstText = text;
    }
  }

  const bounded = adapter.getState();
  assert.equal(bounded.items.length, 10);
  assert.equal(JSON.stringify(bounded).includes(firstText), false);
  assert.throws(() => adapter.open(firstId), /available local intention/i);
  assert.throws(
    () => adapter.save('mw-intention-capacity-0000'),
    /Review this intention before saving/i
  );
});

test('T-MW-03: shell runs the complete local flow with zero API calls and clears it on sign-out', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let calls = 0;
  const client = new Proxy({}, {get() { return () => { calls += 1; throw new Error('client must remain unused'); }; }});
  const shell = createMyWorksShell({session, client});

  assert.equal(shell.openIntentionDrafts().route, 'intention-drafts');
  assert.equal(shell.startLocalIntention().route, 'intention-compose');
  shell.setLocalIntentionText('For patience and peace in our family this week');
  assert.equal(shell.openLocalIntentionVisibility().route, 'intention-visibility');
  shell.setLocalIntentionAudience('PRIVATE');
  shell.setLocalIntentionAudienceUnderstood(true);
  const reviewed = await shell.reviewLocalIntention();
  assert.equal(reviewed.route, 'intention-review-local');
  assert.equal(reviewed.intentionDraft.draft.reviewedDraft.effectiveVisibility, 'PRIVATE');
  const saved = shell.saveLocalIntention('mw-intention-save-shell-1');
  assert.equal(saved.route, 'intention-saved-local');
  assert.equal(saved.intentionDraft.items.length, 1);
  assert.equal(calls, 0);

  const signedOut = shell.signOut();
  assert.equal(signedOut.route, 'welcome');
  assert.equal(signedOut.intentionDraft.items.length, 0);
  assert.equal(signedOut.intentionDraft.draft.text, '');
});

test('T-MW-03: sign-out invalidates a pending shell review without route or state resurrection', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const intentionDraft = createIntentionDraftAdapter({waitForReview: () => pending.promise});
  const client = new Proxy({}, {get() { return () => { throw new Error('client must remain unused'); }; }});
  const shell = createMyWorksShell({session, client, intentionDraft});

  shell.startLocalIntention();
  shell.setLocalIntentionText('For patience and peace while serving our neighbors');
  shell.openLocalIntentionVisibility();
  shell.setLocalIntentionAudienceUnderstood(true);
  const reviewing = shell.reviewLocalIntention();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.signOut().route, 'welcome');
  pending.resolve();
  const afterCompletion = await reviewing;
  assert.equal(afterCompletion.route, 'welcome');
  assert.equal(afterCompletion.intentionDraft.items.length, 0);
  assert.equal(afterCompletion.intentionDraft.draft.reviewedDraft, null);
});

test('T-MW-03: workspace switching clears the journal and unknown local ids are rejected', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = new Proxy({}, {get() { return () => { throw new Error('client must remain unused'); }; }});
  const shell = createMyWorksShell({session, client});

  shell.startLocalIntention();
  shell.setLocalIntentionText('For peace and patience in our family this week');
  shell.openLocalIntentionVisibility();
  shell.setLocalIntentionAudienceUnderstood(true);
  await shell.reviewLocalIntention();
  shell.saveLocalIntention('mw-intention-workspace-0001');
  assert.equal(shell.getView().intentionDraft.items.length, 1);
  const switched = shell.selectWorkspace('personal', null);
  assert.equal(switched.intentionDraft.items.length, 0);
  assert.equal(switched.intentionDraft.draft.text, '');

  const adapter = createIntentionDraftAdapter();
  assert.throws(() => adapter.open('local-intention-missing'), /available local intention/i);
  assert.throws(() => adapter.start('local-intention-missing'), /available local intention/i);
});

test('T-MW-03: configured local review denial and failure remain private and unsaved', async () => {
  for (const [reviewOutcome, expectedPhase] of [['DENIED', 'denied'], ['ERROR', 'error']]) {
    const adapter = createIntentionDraftAdapter({reviewOutcome});
    fillPrivate(adapter);
    const reviewed = await adapter.review();
    assert.equal(reviewed.phase, expectedPhase);
    assert.equal(reviewed.draft.reviewedDraft, null);
    assert.equal(reviewed.items.length, 0);
    assert.equal(reviewed.capabilities.backendMutation, false);
    assert.equal(reviewed.capabilities.publicationAvailable, false);
  }
});

test('T-MW-03: Figma-aligned intention UI exposes accessible audience and clear controls', async () => {
  const components = await readFile(new URL('../src/MyWorksV5.js', import.meta.url), 'utf8');
  const app = await readFile(new URL('../App.js', import.meta.url), 'utf8');
  const adapter = await readFile(new URL('../src/intention-draft.mjs', import.meta.url), 'utf8');
  assert.match(components, /Your private intentions/);
  assert.match(components, /Prayer intention visibility/);
  assert.match(components, /Review your intention/);
  assert.match(components, /Intention saved for this session/);
  assert.match(components, /accessibilityRole="radio"/);
  assert.match(components, /accessibilityRole="checkbox"/);
  assert.match(components, /accessibilityRole="alert"/);
  assert.match(app, /intention-visibility/);
  assert.match(app, /intention-review-local/);
  assert.doesNotMatch(adapter, /fetch\s*\(|WebSocket|AsyncStorage|createIntention\s*\(/);
});
