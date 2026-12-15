export const WORKSPACE_FIXTURE_VERSION = 'myworks-mw-01-workspaces-v1';

export const WORKSPACE_KINDS = Object.freeze({
  PERSONAL: 'PERSONAL',
  MINISTRY_RESPONDER: 'MINISTRY_RESPONDER',
  PARISH_COORDINATOR: 'PARISH_COORDINATOR'
});

const DEFAULT_GRANTS = Object.freeze([
  Object.freeze({
    workspaceId: 'personal',
    kind: WORKSPACE_KINDS.PERSONAL,
    label: 'Personal',
    description: 'Prayer, requests, learning and service.',
    subjectId: 'CURRENT',
    tenantId: null,
    tenantLabel: 'Personal account',
    status: 'ACTIVE',
    verification: 'SELF',
    capabilities: ['PERSONAL_HOME']
  }),
  Object.freeze({
    workspaceId: 'ministry-fixture-parish-a',
    kind: WORKSPACE_KINDS.MINISTRY_RESPONDER,
    label: 'Ministry responder',
    description: 'Synthetic verified-role preview. No protected assignments are loaded.',
    subjectId: 'CURRENT',
    tenantId: 'fixture-parish-a',
    tenantLabel: 'Fixture Parish A',
    status: 'ACTIVE',
    verification: 'SYNTHETIC_VERIFIED',
    capabilities: ['MINISTRY_PREVIEW']
  }),
  Object.freeze({
    workspaceId: 'coordinator-revoked-fixture',
    kind: WORKSPACE_KINDS.PARISH_COORDINATOR,
    label: 'Parish coordinator',
    description: 'Former synthetic coordinator grant.',
    subjectId: 'CURRENT',
    tenantId: 'fixture-parish-a',
    tenantLabel: 'Fixture Parish A',
    status: 'REVOKED',
    verification: 'REVOKED',
    capabilities: []
  })
]);

function cloneGrant(grant) {
  return Object.freeze({
    workspaceId: grant.workspaceId,
    kind: grant.kind,
    label: grant.label,
    description: grant.description,
    tenantId: grant.tenantId ?? null,
    tenantLabel: grant.tenantLabel || (grant.tenantId ? 'Authorized organization' : 'Personal account'),
    status: grant.status,
    verification: grant.verification,
    capabilities: Object.freeze([...(grant.capabilities || [])]),
    authoritySynthetic: true,
    liveAuthority: false,
    canReadProtectedRecords: false,
    canPerformLiveActions: false
  });
}

function subjectMatches(grant, subject) {
  return grant.subjectId === 'CURRENT' || grant.subjectId === subject;
}

export function createWorkspaceAccessAdapter({grants = DEFAULT_GRANTS, now = () => Date.now()} = {}) {
  const records = grants.map((grant) => ({
    capabilities: [],
    verification: 'UNVERIFIED',
    status: 'PENDING',
    ...grant
  }));
  let currentSubject = null;
  let activeWorkspace = null;
  let phase = 'empty';
  let denialReason = null;
  let message = 'Sign in to choose an authorized workspace.';

  function effectiveStatus(grant) {
    if (grant.status !== 'ACTIVE') return grant.status;
    if (grant.expiresAt != null && Number(grant.expiresAt) <= now()) return 'EXPIRED';
    return 'ACTIVE';
  }

  function visibleFor(subject) {
    if (!subject) return [];
    return records
      .filter((grant) =>
        subjectMatches(grant, subject)
        && effectiveStatus(grant) === 'ACTIVE'
        && (grant.kind === WORKSPACE_KINDS.PERSONAL
          || ['SYNTHETIC_VERIFIED', 'VERIFIED'].includes(grant.verification))
      )
      .map((grant) => cloneGrant({...grant, status: 'ACTIVE'}));
  }

  function snapshot() {
    return Object.freeze({
      phase,
      message,
      denialReason,
      activeWorkspace,
      workspaces: Object.freeze(visibleFor(currentSubject)),
      fixtureVersion: WORKSPACE_FIXTURE_VERSION,
      subjectBound: Boolean(currentSubject),
      authoritySynthetic: true,
      liveAuthority: false,
      canReadProtectedRecords: false,
      canPerformLiveActions: false
    });
  }

  function deny(reason, deniedMessage) {
    activeWorkspace = null;
    phase = 'denied';
    denialReason = reason;
    message = deniedMessage;
    return snapshot();
  }

  function choosePersonal(subject) {
    const personal = records.find((grant) =>
      grant.kind === WORKSPACE_KINDS.PERSONAL
      && subjectMatches(grant, subject)
      && effectiveStatus(grant) === 'ACTIVE'
    );
    activeWorkspace = personal ? cloneGrant({...personal, status: 'ACTIVE'}) : null;
  }

  return {
    getState() {
      return snapshot();
    },
    startSession({subject} = {}) {
      currentSubject = String(subject || '').trim() || null;
      denialReason = null;
      if (!currentSubject) {
        activeWorkspace = null;
        phase = 'empty';
        message = 'Sign in to choose an authorized workspace.';
        return snapshot();
      }
      choosePersonal(currentSubject);
      phase = activeWorkspace ? 'success' : 'empty';
      message = activeWorkspace
        ? 'Personal workspace selected. Protected ministry authority remains disabled.'
        : 'No authorized workspace is available.';
      return snapshot();
    },
    list({subject} = {}) {
      const requestedSubject = String(subject || '').trim();
      if (!requestedSubject) return deny('SIGN_IN_REQUIRED', 'Sign in to choose an authorized workspace.');
      if (currentSubject && currentSubject !== requestedSubject) {
        return deny('ACCESS_UNAVAILABLE', 'That workspace is unavailable. Protected information remains hidden.');
      }
      currentSubject = requestedSubject;
      if (activeWorkspace && !visibleFor(currentSubject).some((item) => item.workspaceId === activeWorkspace.workspaceId)) {
        choosePersonal(currentSubject);
      }
      phase = visibleFor(currentSubject).length ? 'success' : 'empty';
      denialReason = null;
      message = phase === 'success'
        ? 'Only current, subject-bound workspace grants are shown.'
        : 'No authorized workspace is available.';
      return snapshot();
    },
    select({workspaceId, subject, tenantId} = {}) {
      const requestedSubject = String(subject || '').trim();
      const requestedId = String(workspaceId || '').trim();
      if (!requestedSubject || !requestedId) {
        return deny('ACCESS_UNAVAILABLE', 'That workspace is unavailable. Protected information remains hidden.');
      }
      if (currentSubject && currentSubject !== requestedSubject) {
        return deny('ACCESS_UNAVAILABLE', 'That workspace is unavailable. Protected information remains hidden.');
      }
      currentSubject = requestedSubject;
      const grant = records.find((item) => item.workspaceId === requestedId && subjectMatches(item, requestedSubject));
      if (!grant) {
        return deny('ACCESS_UNAVAILABLE', 'That workspace is unavailable. Protected information remains hidden.');
      }
      const status = effectiveStatus(grant);
      if (status === 'REVOKED') {
        return deny('ACCESS_REVOKED', 'Your previous staff or publication authorization is no longer valid.');
      }
      if (status === 'EXPIRED') {
        return deny('ACCESS_EXPIRED', 'This workspace authorization has expired. Protected information remains hidden.');
      }
      if (status !== 'ACTIVE') {
        return deny('ACCESS_UNAVAILABLE', 'That workspace is unavailable. Protected information remains hidden.');
      }
      const expectedTenant = grant.tenantId ?? null;
      const requestedTenant = tenantId === undefined ? expectedTenant : (tenantId ?? null);
      if (requestedTenant !== expectedTenant) {
        return deny('ACCESS_UNAVAILABLE', 'That workspace is unavailable. Protected information remains hidden.');
      }
      if (grant.kind !== WORKSPACE_KINDS.PERSONAL
          && !['SYNTHETIC_VERIFIED', 'VERIFIED'].includes(grant.verification)) {
        return deny('ACCESS_UNAVAILABLE', 'Current organization verification is required. Protected information remains hidden.');
      }
      activeWorkspace = cloneGrant({...grant, status: 'ACTIVE'});
      phase = 'success';
      denialReason = null;
      message = grant.kind === WORKSPACE_KINDS.PERSONAL
        ? 'Personal workspace selected.'
        : 'Synthetic role preview selected. Live authority and protected records remain disabled.';
      return snapshot();
    },
    requireCapability(capability) {
      const allowed = Boolean(
        activeWorkspace
        && activeWorkspace.capabilities.includes(capability)
        && activeWorkspace.liveAuthority
        && activeWorkspace.canReadProtectedRecords
      );
      if (!allowed) {
        return deny('ACCESS_UNAVAILABLE', 'Current verified live authority is required. Protected information remains hidden.');
      }
      return snapshot();
    },
    reset() {
      currentSubject = null;
      activeWorkspace = null;
      phase = 'empty';
      denialReason = null;
      message = 'Sign in to choose an authorized workspace.';
      return snapshot();
    }
  };
}
