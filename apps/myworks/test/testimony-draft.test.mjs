import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile, stat} from 'node:fs/promises';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createMyWorksShell} from '../src/shell.mjs';
import {
  TESTIMONY_AUDIENCES,
  TESTIMONY_CONSENT_VERSION,
  TESTIMONY_FIXTURE_VERSION,
  createTestimonyDraftAdapter
} from '../src/testimony-draft.mjs';

function deferred() {
  let resolve;
  const promise = new Promise((ok) => { resolve = ok; });
  return {promise, resolve};
}

function fillValidDraft(adapter) {
  adapter.setTitle('A quiet work of mercy');
  adapter.setTranscript('A neighbor showed me how a small, ordinary act of service can become a lasting habit of mercy.');
  adapter.setAudience('PARISH_REVIEW');
  adapter.setConsent('consentToDraft', true);
  adapter.setConsent('consentToAudience', true);
  adapter.setConsent('rightsConfirmed', true);
}

test('T-MW-06: testimony drafts begin empty and hard-disable recording, AI, persistence and publication', () => {
  const adapter = createTestimonyDraftAdapter();
  const draft = adapter.getState();
  assert.equal(draft.phase, 'empty');
  assert.equal(draft.audience, 'PRIVATE');
  assert.equal(draft.fixtureVersion, TESTIMONY_FIXTURE_VERSION);
  assert.equal(draft.consentVersion, TESTIMONY_CONSENT_VERSION);
  assert.equal(draft.recordingStarted, false);
  assert.equal(draft.aiPromptUse, false);
  assert.equal(draft.durableStorage, false);
  assert.equal(draft.submitted, false);
  assert.equal(draft.published, false);
  assert.deepEqual(TESTIMONY_AUDIENCES.map((item) => item.id), ['PRIVATE', 'PARISH_REVIEW', 'PUBLIC_REVIEW']);
});

test('T-MW-06: explicit speaker, audience and rights consent is required before local review', async () => {
  const adapter = createTestimonyDraftAdapter();
  adapter.setTitle('A quiet work of mercy');
  adapter.setTranscript('A neighbor showed me how a small, ordinary act of service can become a lasting habit of mercy.');
  adapter.setAudience('PUBLIC_REVIEW');

  const noConsent = await adapter.review();
  assert.equal(noConsent.phase, 'error');
  assert.match(noConsent.message, /speaker consents/i);
  assert.equal(noConsent.recordingStarted, false);
  assert.equal(noConsent.published, false);

  adapter.setConsent('consentToDraft', true);
  const noAudienceConsent = await adapter.review();
  assert.equal(noAudienceConsent.phase, 'error');
  assert.match(noAudienceConsent.message, /selected audience/i);

  adapter.setConsent('consentToAudience', true);
  const noRights = await adapter.review();
  assert.equal(noRights.phase, 'error');
  assert.match(noRights.message, /speaker or.*authorized/i);

  adapter.setConsent('rightsConfirmed', true);
  const publicPreference = await adapter.review();
  assert.equal(publicPreference.phase, 'success');
  assert.equal(publicPreference.reviewedDraft.audience, 'PUBLIC_REVIEW');
  assert.equal(publicPreference.reviewedDraft.publicationAuthorized, false);
  assert.equal(publicPreference.published, false);
});

test('T-MW-06: deterministic review exposes loading then a non-published success revision', async () => {
  const pending = deferred();
  const adapter = createTestimonyDraftAdapter({waitForReview: () => pending.promise});
  fillValidDraft(adapter);

  const reviewing = adapter.review();
  assert.equal(adapter.getState().phase, 'loading');
  assert.equal(adapter.getState().reviewedDraft, null);
  pending.resolve();

  const reviewed = await reviewing;
  assert.equal(reviewed.phase, 'success');
  assert.equal(reviewed.reviewedDraft.revision, 1);
  assert.equal(reviewed.reviewedDraft.audience, 'PARISH_REVIEW');
  assert.equal(reviewed.reviewedDraft.speakerApproved, true);
  assert.equal(reviewed.reviewedDraft.publicationAuthorized, false);
  assert.equal(reviewed.reviewedDraft.submitted, false);
  assert.equal(reviewed.reviewedDraft.published, false);
  assert.equal(reviewed.durableStorage, false);
});

test('T-MW-06: sensitive pastoral details produce a denied state without losing editability', async () => {
  const adapter = createTestimonyDraftAdapter();
  fillValidDraft(adapter);
  adapter.setTranscript('This testimony contains confession details that belong only in an appropriate protected pastoral channel.');
  adapter.setConsent('consentToAudience', true);

  const denied = await adapter.review();
  assert.equal(denied.phase, 'denied');
  assert.match(denied.message, /protected pastoral channel/i);
  assert.equal(denied.reviewedDraft, null);
  assert.equal(denied.editable, true);
  assert.equal(denied.submitted, false);
  assert.equal(denied.published, false);
});

test('T-MW-06: deterministic adapter error preserves the in-memory draft for correction', async () => {
  const adapter = createTestimonyDraftAdapter({reviewOutcome: 'ERROR'});
  fillValidDraft(adapter);
  const failed = await adapter.review();
  assert.equal(failed.phase, 'error');
  assert.match(failed.message, /still editable/i);
  assert.equal(failed.title, 'A quiet work of mercy');
  assert.equal(failed.transcript.length > 40, true);
  assert.equal(failed.reviewedDraft, null);
});

test('T-MW-06: correction requires audience reconfirmation and withdrawal is a two-step clear', async () => {
  const adapter = createTestimonyDraftAdapter();
  fillValidDraft(adapter);
  const reviewed = await adapter.review();
  assert.equal(reviewed.phase, 'success');

  const editing = adapter.edit();
  assert.equal(editing.phase, 'empty');
  assert.equal(editing.consentToDraft, false);
  assert.equal(editing.consentToAudience, false);
  assert.equal(editing.rightsConfirmed, false);
  assert.equal(editing.reviewedDraft, null);
  adapter.setConsent('consentToDraft', true);
  adapter.setConsent('consentToAudience', true);
  adapter.setConsent('rightsConfirmed', true);
  const reviewedAgain = await adapter.review();
  assert.equal(reviewedAgain.phase, 'success');

  const requested = adapter.requestWithdrawal();
  assert.equal(requested.withdrawalPending, true);
  const kept = adapter.cancelWithdrawal();
  assert.equal(kept.withdrawalPending, false);
  assert.notEqual(kept.title, '');

  adapter.requestWithdrawal();
  const withdrawn = adapter.confirmWithdrawal();
  assert.equal(withdrawn.phase, 'success');
  assert.equal(withdrawn.title, '');
  assert.equal(withdrawn.transcript, '');
  assert.equal(withdrawn.submitted, false);
  assert.equal(withdrawn.published, false);
  assert.match(withdrawn.message, /cleared/i);
});

test('T-MW-06: MyWorks shell integrates testimony loading, review and logout clearing without API calls', async () => {
  const pending = deferred();
  const testimonyDraft = createTestimonyDraftAdapter({waitForReview: () => pending.promise});
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({session, client: {}, testimonyDraft});

  const opened = shell.openTestimonyDraft();
  assert.equal(opened.route, 'testimony-create');
  shell.setTestimonyTitle('A quiet work of mercy');
  shell.setTestimonyTranscript('A neighbor showed me how a small, ordinary act of service can become a lasting habit of mercy.');
  shell.setTestimonyAudience('PARISH_REVIEW');
  shell.setTestimonyConsent('consentToDraft', true);
  shell.setTestimonyConsent('consentToAudience', true);
  shell.setTestimonyConsent('rightsConfirmed', true);

  const review = shell.reviewTestimonyDraft();
  assert.equal(shell.getView().route, 'testimony-review');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve();
  const reviewed = await review;
  assert.equal(reviewed.phase, 'success');
  assert.equal(reviewed.testimonyDraft.reviewedDraft.publicationAuthorized, false);

  const signedOut = shell.signOut();
  assert.equal(signedOut.route, 'welcome');
  assert.equal(signedOut.testimonyDraft.title, '');
  assert.equal(signedOut.testimonyDraft.transcript, '');
});

test('T-MW-06: expired sessions clear protected testimony draft state', () => {
  let now = 1_000;
  const session = createLocalSession({
    appId: 'myworks',
    storage: memoryStorage(),
    now: () => now,
    ttlMs: 1_000
  });
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({session, client: {}});
  shell.openTestimonyDraft();
  shell.setTestimonyTitle('A temporary testimony');
  shell.setTestimonyTranscript('This temporary testimony is long enough for review but must be cleared when the local session expires.');
  assert.notEqual(shell.getView().testimonyDraft.transcript, '');

  now = 3_000;
  const expired = shell.getView();
  assert.equal(expired.route, 'sign-in');
  assert.match(expired.error, /expired/i);
  assert.equal(expired.testimonyDraft.title, '');
  assert.equal(expired.testimonyDraft.transcript, '');
});

test('T-MW-06: Figma-aligned controls retain accessible roles and use the local emblem', async () => {
  const componentSource = await readFile(new URL('../src/MyWorksV5.js', import.meta.url), 'utf8');
  const appSource = await readFile(new URL('../App.js', import.meta.url), 'utf8');
  assert.match(componentSource, /accessibilityRole="checkbox"/);
  assert.match(componentSource, /accessibilityRole="radio"/);
  assert.match(componentSource, /accessibilityRole="tab"/);
  assert.match(componentSource, /accessibilityLiveRegion="assertive"/);
  assert.match(componentSource, /nyahs-ark-emblem\.png/);
  assert.match(appSource, /Live your faith through service|<HomeHero/);
  assert.match(appSource, /Create a consent-first testimony draft/);
  const assetUrl = new URL('../assets/nyahs-ark-emblem.png', import.meta.url);
  await access(assetUrl);
  assert.equal((await stat(assetUrl)).size > 0, true);
});
