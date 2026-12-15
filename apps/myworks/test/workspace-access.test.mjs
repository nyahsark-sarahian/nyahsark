import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createMyWorksShell} from '../src/shell.mjs';
import {
  WORKSPACE_FIXTURE_VERSION,
  WORKSPACE_KINDS,
  createWorkspaceAccessAdapter
} from '../src/workspace-access.mjs';

function activeGrant(overrides = {}) {
  return {
    workspaceId: 'personal',
    kind: WORKSPACE_KINDS.PERSONAL,
    label: 'Personal',
    description: 'Personal workspace.',
    subjectId: 'CURRENT',
    tenantId: null,
    tenantLabel: 'Personal account',
    status: 'ACTIVE',
    verification: 'SELF',
    capabilities: ['PERSONAL_HOME'],
    ...overrides
  };
}

test('T-MW-01: default workspace entry exposes only current active grants and no live authority', () => {
  const adapter = createWorkspaceAccessAdapter();
  const started = adapter.startSession({subject: 'subject-a'});
  assert.equal(started.fixtureVersion, WORKSPACE_FIXTURE_VERSION);
  assert.equal(started.phase, 'success');
  assert.equal(started.activeWorkspace.kind, WORKSPACE_KINDS.PERSONAL);
  assert.deepEqual(started.workspaces.map((item) => item.workspaceId), [
    'personal',
    'ministry-fixture-parish-a'
  ]);
  assert.equal(started.workspaces.some((item) => item.workspaceId === 'coordinator-revoked-fixture'), false);
  for (const workspace of started.workspaces) {
    assert.equal(workspace.authoritySynthetic, true);
    assert.equal(workspace.liveAuthority, false);
    assert.equal(workspace.canReadProtectedRecords, false);
    assert.equal(workspace.canPerformLiveActions, false);
  }
});

test('T-MW-01: subject and tenant mismatches are denied without enumerating another grant', () => {
  const adapter = createWorkspaceAccessAdapter({grants: [
    activeGrant(),
    activeGrant({
      workspaceId: 'responder-a',
      kind: WORKSPACE_KINDS.MINISTRY_RESPONDER,
      label: 'Responder A',
      subjectId: 'subject-a',
      tenantId: 'tenant-a',
      tenantLabel: 'Tenant A',
      verification: 'SYNTHETIC_VERIFIED',
      capabilities: ['MINISTRY_PREVIEW']
    }),
    activeGrant({
      workspaceId: 'responder-b',
      kind: WORKSPACE_KINDS.MINISTRY_RESPONDER,
      label: 'Responder B',
      subjectId: 'subject-b',
      tenantId: 'tenant-b',
      tenantLabel: 'Tenant B',
      verification: 'SYNTHETIC_VERIFIED',
      capabilities: ['MINISTRY_PREVIEW']
    })
  ]});

  const listed = adapter.startSession({subject: 'subject-a'});
  assert.equal(listed.workspaces.some((item) => item.workspaceId === 'responder-a'), true);
  assert.equal(listed.workspaces.some((item) => item.workspaceId === 'responder-b'), false);

  const wrongTenant = adapter.select({workspaceId: 'responder-a', subject: 'subject-a', tenantId: 'tenant-b'});
  assert.equal(wrongTenant.phase, 'denied');
  assert.equal(wrongTenant.denialReason, 'ACCESS_UNAVAILABLE');
  assert.equal(wrongTenant.activeWorkspace, null);
  assert.doesNotMatch(wrongTenant.message, /tenant-a|tenant-b|Responder A/i);

  const wrongSubject = adapter.select({workspaceId: 'responder-b', subject: 'subject-a', tenantId: 'tenant-b'});
  assert.equal(wrongSubject.phase, 'denied');
  assert.equal(wrongSubject.denialReason, 'ACCESS_UNAVAILABLE');
  assert.doesNotMatch(wrongSubject.message, /Responder B|Tenant B/i);
});

test('T-MW-01: revoked, expired and unverified role grants never enter a protected workspace', () => {
  let now = 10_000;
  const adapter = createWorkspaceAccessAdapter({
    now: () => now,
    grants: [
      activeGrant(),
      activeGrant({
        workspaceId: 'revoked-role',
        kind: WORKSPACE_KINDS.PARISH_COORDINATOR,
        status: 'REVOKED',
        verification: 'REVOKED',
        tenantId: 'tenant-a'
      }),
      activeGrant({
        workspaceId: 'expired-role',
        kind: WORKSPACE_KINDS.MINISTRY_RESPONDER,
        verification: 'SYNTHETIC_VERIFIED',
        tenantId: 'tenant-a',
        expiresAt: 9_999
      }),
      activeGrant({
        workspaceId: 'unverified-role',
        kind: WORKSPACE_KINDS.MINISTRY_RESPONDER,
        verification: 'PENDING',
        tenantId: 'tenant-a'
      })
    ]
  });
  const listed = adapter.startSession({subject: 'subject-a'});
  assert.equal(listed.workspaces.some((item) => item.workspaceId === 'revoked-role'), false);
  assert.equal(listed.workspaces.some((item) => item.workspaceId === 'expired-role'), false);
  assert.equal(listed.workspaces.some((item) => item.workspaceId === 'unverified-role'), false);

  const revoked = adapter.select({workspaceId: 'revoked-role', subject: 'subject-a', tenantId: 'tenant-a'});
  assert.equal(revoked.phase, 'denied');
  assert.equal(revoked.denialReason, 'ACCESS_REVOKED');
  assert.equal(revoked.activeWorkspace, null);

  const expired = adapter.select({workspaceId: 'expired-role', subject: 'subject-a', tenantId: 'tenant-a'});
  assert.equal(expired.phase, 'denied');
  assert.equal(expired.denialReason, 'ACCESS_EXPIRED');
  assert.equal(expired.activeWorkspace, null);

  now = 8_000;
  const unverified = adapter.select({workspaceId: 'unverified-role', subject: 'subject-a', tenantId: 'tenant-a'});
  assert.equal(unverified.phase, 'denied');
  assert.equal(unverified.denialReason, 'ACCESS_UNAVAILABLE');
  assert.equal(unverified.canReadProtectedRecords, false);
});

test('T-MW-01: guest entry can read the public directory but cannot cross into private requests', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let privateCalls = 0;
  const client = {
    async listChurches() {
      return {items: [{
        church_id: 'church-public-a',
        public_slug: 'public-parish',
        display_name: 'Public Fixture Parish',
        city: 'Example',
        region: 'NY',
        source_label: 'Directory fixture'
      }]};
    },
    async getChurch() {
      return {
        church_id: 'church-public-a',
        public_slug: 'public-parish',
        display_name: 'Public Fixture Parish',
        city: 'Example',
        source_label: 'Directory fixture',
        dispatch: false
      };
    },
    async listRequests() {
      privateCalls += 1;
      return {items: []};
    }
  };
  const shell = createMyWorksShell({session, client});
  assert.equal(shell.getView().route, 'welcome');
  assert.equal(shell.getView().session, null);

  const directory = await shell.openChurches();
  assert.equal(directory.route, 'churches');
  assert.equal(directory.phase, 'success');
  assert.equal(directory.session, null);
  assert.equal(directory.churches[0].display_name, 'Public Fixture Parish');
  assert.equal(directory.requests.length, 0);

  const church = await shell.openChurch('public-parish');
  assert.equal(church.route, 'church');
  assert.equal(church.session, null);
  const privateRoute = await shell.openMyRequests();
  assert.equal(privateRoute.route, 'sign-in');
  assert.equal(privateCalls, 0);
  assert.equal(privateRoute.requests.length, 0);
});

test('T-MW-01: local account entry keeps the Catholic profile optional and sends no credential or profile request', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let profileCalls = 0;
  const client = {
    async createProfile() {
      profileCalls += 1;
      throw new Error('Optional profile endpoint must not run during local account entry.');
    }
  };
  const shell = createMyWorksShell({session, client});
  shell.openSignIn();
  shell.setDisplayName('Pat');
  const entered = await shell.continueLocalSession();
  assert.equal(entered.route, 'home');
  assert.equal(entered.phase, 'success');
  assert.equal(entered.profile, null);
  assert.equal(entered.session.display_name, 'Pat');
  assert.equal(entered.session.identity_worker, false);
  assert.equal(entered.session.website_auth, false);
  assert.equal(entered.workspace.kind, WORKSPACE_KINDS.PERSONAL);
  assert.equal(profileCalls, 0);
});

test('T-MW-01: synthetic ministry mode routes safely and refuses protected priest queues', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let queueCalls = 0;
  const client = {
    async priestQueue() {
      queueCalls += 1;
      return {items: [{request_id: 'should-not-load'}]};
    }
  };
  const shell = createMyWorksShell({session, client});
  const chooser = shell.openWorkspaces();
  const ministry = chooser.workspaces.find((item) => item.kind === WORKSPACE_KINDS.MINISTRY_RESPONDER);
  assert.ok(ministry);

  const preview = shell.selectWorkspace(ministry.workspaceId, ministry.tenantId);
  assert.equal(preview.route, 'workspace');
  assert.equal(preview.workspace.kind, WORKSPACE_KINDS.MINISTRY_RESPONDER);
  assert.equal(preview.workspace.tenantId, 'fixture-parish-a');
  assert.equal(preview.workspace.liveAuthority, false);
  assert.equal(preview.workspace.canReadProtectedRecords, false);

  const refused = await shell.openPriestQueue();
  assert.equal(refused.route, 'access-revoked');
  assert.equal(refused.phase, 'denied');
  assert.equal(refused.priestQueue.length, 0);
  assert.equal(refused.selectedRequest, null);
  assert.equal(queueCalls, 0);
});

test('T-MW-01: role switching clears private draft state and revoked deep links remain denied', () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({session, client: {}});
  shell.openTestimonyDraft();
  shell.setTestimonyTitle('Temporary testimony');
  shell.setTestimonyTranscript('This private local testimony text must be cleared whenever the selected workspace changes.');
  assert.notEqual(shell.getView().testimonyDraft.transcript, '');

  const ministry = shell.openWorkspaces().workspaces.find((item) => item.kind === WORKSPACE_KINDS.MINISTRY_RESPONDER);
  const switched = shell.selectWorkspace(ministry.workspaceId, ministry.tenantId);
  assert.equal(switched.route, 'workspace');
  assert.equal(switched.testimonyDraft.transcript, '');

  const revoked = shell.selectWorkspace('coordinator-revoked-fixture', 'fixture-parish-a');
  assert.equal(revoked.route, 'access-revoked');
  assert.equal(revoked.phase, 'denied');
  assert.equal(revoked.workspace, null);
  assert.equal(revoked.requests.length, 0);
  assert.equal(revoked.selectedRequest, null);

  const recovered = shell.selectWorkspace('personal', null);
  assert.equal(recovered.route, 'home');
  assert.equal(recovered.workspace.kind, WORKSPACE_KINDS.PERSONAL);
  assert.equal(recovered.workspace.liveAuthority, false);
});

test('T-MW-01: sign-out clears workspace state and returns to the Figma-aligned welcome entry', () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({session, client: {}});
  const signedOut = shell.signOut();
  assert.equal(signedOut.route, 'welcome');
  assert.equal(signedOut.session, null);
  assert.equal(signedOut.workspace, null);
  assert.equal(signedOut.workspaces.length, 0);
  assert.equal(signedOut.workspaceAccess.subjectBound, false);
});

test('T-MW-01: account and workspace UI retains accessible role, tenant and revoked-state controls', async () => {
  const componentSource = await readFile(new URL('../src/MyWorksV5.js', import.meta.url), 'utf8');
  const appSource = await readFile(new URL('../App.js', import.meta.url), 'utf8');
  assert.match(componentSource, /Welcome to MyWorks/);
  assert.match(componentSource, /Choose your workspace/);
  assert.match(componentSource, /Access revoked/);
  assert.match(componentSource, /Access expired/);
  assert.match(componentSource, /Access unavailable/);
  assert.match(componentSource, /accessibilityRole="alert"/);
  assert.match(componentSource, /current subject-bound grants/);
  assert.match(componentSource, /live authority: false/);
  assert.match(appSource, /Continue with local fixture/);
  assert.match(appSource, /shell\.selectWorkspace\(workspaceId, tenantId\)/);
  assert.doesNotMatch(appSource, /label="Priest human queue"/);
});
