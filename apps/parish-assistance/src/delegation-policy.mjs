export const DELEGATION_CONTRACT_VERSION = 'pa-delegation-client-v1';
export const DELEGATION_CONSENT_VERSION = 'fixture-delegation-consent-2026-12-v1';
export const LOCAL_FIXTURE_REQUESTER_REF = 'PA-REQUESTER-LOCAL-FIXTURE';

export const DELEGATION_RELATIONSHIPS = [
  {value: 'FAMILY', label: 'Family member'},
  {value: 'CAREGIVER', label: 'Authorized caregiver'},
  {value: 'FRIEND', label: 'Friend or neighbor'},
  {value: 'OTHER_AUTHORIZED', label: 'Other authorized relationship'}
];

export const DELEGATION_AUTHORITY_BASES = [
  {value: 'DIRECT_PERMISSION', label: 'The person directly gave permission'},
  {value: 'DOCUMENTED_LEGAL_AUTHORITY', label: 'I hold current documented legal authority'},
  {value: 'AUTHORIZED_REPRESENTATIVE', label: 'I am an authorized representative for this purpose'}
];

export const DELEGATION_SCOPES = [
  {
    value: 'SUBMIT_ONLY',
    label: 'Submit this request only',
    detail: 'No access to another request or protected record.',
    actions: ['SUBMIT_REQUEST']
  },
  {
    value: 'SUBMIT_AND_STATUS',
    label: 'Submit and view status-only updates',
    detail: 'Status only; no protected narrative, scheduling authority, or responder details.',
    actions: ['SUBMIT_REQUEST', 'VIEW_STATUS']
  }
];

export const DELEGATION_EXPIRIES = [
  {
    value: 'AFTER_SUBMISSION',
    label: 'End after this request is submitted',
    detail: 'The synthetic grant is consumed by one confirmed submission.',
    durationMs: 24 * 60 * 60 * 1000
  },
  {
    value: 'SEVEN_DAYS',
    label: 'Seven days',
    detail: 'The synthetic grant expires after seven days even if unused.',
    durationMs: 7 * 24 * 60 * 60 * 1000
  }
];

export const DELEGATION_STATUSES = ['ACTIVE', 'EXPIRED', 'REVOKED', 'CONSUMED'];

function enumValue(options, value) {
  return options.some((option) => option.value === value) ? value : null;
}

function boundedString(value, maximum = 100) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, maximum) : null;
}

export function isOpaqueSubjectRef(value) {
  return typeof value === 'string' && /^PA-SUBJECT-[A-Z0-9-]{4,80}$/i.test(value);
}

export function permittedActionsForScope(scope) {
  return [...(DELEGATION_SCOPES.find((item) => item.value === scope)?.actions || [])];
}

export function expiryForPolicy(policy, createdAtMs) {
  const option = DELEGATION_EXPIRIES.find((item) => item.value === policy);
  if (!option || !Number.isFinite(createdAtMs)) return null;
  return new Date(createdAtMs + option.durationMs).toISOString();
}

export function buildDelegationPayload(draft, {operationId, requesterRef = LOCAL_FIXTURE_REQUESTER_REF} = {}) {
  return {
    operationId: operationId || draft?.delegationOperationId || null,
    requesterRef,
    subjectRef: draft?.subjectRef || null,
    categoryId: draft?.categoryId || null,
    subcategoryId: draft?.subcategoryId || null,
    relationship: draft?.relationship || null,
    authorityBasis: draft?.authorityBasis || null,
    scope: draft?.delegationScope || null,
    expiryPolicy: draft?.delegationExpiry || null,
    consent: {
      version: DELEGATION_CONSENT_VERSION,
      granted: draft?.authorityConfirmed === true
    },
    expectedVersion: 0,
    synthetic: true
  };
}

export function validateDelegationPayload(payload) {
  const errors = {};
  if (!payload?.operationId) errors.delegationOperationId = 'A stable delegation operation reference is required.';
  if (payload?.requesterRef !== LOCAL_FIXTURE_REQUESTER_REF) errors.requesterRef = 'The fixture requester reference is unavailable.';
  if (!isOpaqueSubjectRef(payload?.subjectRef)) errors.subjectRef = 'Create an opaque synthetic subject reference.';
  if (!boundedString(payload?.categoryId, 100)) errors.categoryId = 'Choose the synthetic request category first.';
  if (!boundedString(payload?.subcategoryId, 100)) errors.subcategoryId = 'Choose the synthetic request subcategory first.';
  if (!enumValue(DELEGATION_RELATIONSHIPS, payload?.relationship)) errors.relationship = 'Choose the authorized relationship.';
  if (!enumValue(DELEGATION_AUTHORITY_BASES, payload?.authorityBasis)) errors.authorityBasis = 'Choose the valid permission or authority basis.';
  if (!enumValue(DELEGATION_SCOPES, payload?.scope)) errors.delegationScope = 'Choose the permitted actions for this request.';
  if (!enumValue(DELEGATION_EXPIRIES, payload?.expiryPolicy)) errors.delegationExpiry = 'Choose when delegated access ends.';
  if (payload?.consent?.version !== DELEGATION_CONSENT_VERSION || payload?.consent?.granted !== true) {
    errors.authorityConfirmed = 'Confirm current permission or lawful authority.';
  }
  return errors;
}

export function delegationStatusAt(grant, nowMs) {
  if (!grant || grant.status !== 'ACTIVE') return grant?.status || null;
  const expiresAt = Date.parse(grant.expiresAt || '');
  return Number.isFinite(expiresAt) && Number.isFinite(nowMs) && expiresAt <= nowMs ? 'EXPIRED' : 'ACTIVE';
}

export function sanitizeDelegationGrant(value) {
  if (!value || value.synthetic !== true) return null;
  const delegationId = boundedString(value.delegationId);
  const requesterRef = value.requesterRef === LOCAL_FIXTURE_REQUESTER_REF ? value.requesterRef : null;
  const subjectRef = isOpaqueSubjectRef(value.subjectRef) ? value.subjectRef.slice(0, 100) : null;
  const categoryId = boundedString(value.categoryId);
  const subcategoryId = boundedString(value.subcategoryId);
  const relationship = enumValue(DELEGATION_RELATIONSHIPS, value.relationship);
  const authorityBasis = enumValue(DELEGATION_AUTHORITY_BASES, value.authorityBasis);
  const scope = enumValue(DELEGATION_SCOPES, value.scope);
  const expiryPolicy = enumValue(DELEGATION_EXPIRIES, value.expiryPolicy);
  const status = DELEGATION_STATUSES.includes(value.status) ? value.status : null;
  const createdAt = Number.isFinite(Date.parse(value.createdAt || '')) ? value.createdAt : null;
  const expiresAt = Number.isFinite(Date.parse(value.expiresAt || '')) ? value.expiresAt : null;
  if (!delegationId || !requesterRef || !subjectRef || !categoryId || !subcategoryId || !relationship || !authorityBasis || !scope || !expiryPolicy || !status || !createdAt || !expiresAt) return null;
  return {
    delegationId,
    requesterRef,
    subjectRef,
    categoryId,
    subcategoryId,
    relationship,
    authorityBasis,
    scope,
    expiryPolicy,
    permittedActions: permittedActionsForScope(scope),
    consentVersion: DELEGATION_CONSENT_VERSION,
    status,
    version: Number.isSafeInteger(value.version) && value.version > 0 ? value.version : 1,
    createdAt,
    expiresAt,
    revokedAt: Number.isFinite(Date.parse(value.revokedAt || '')) ? value.revokedAt : null,
    consumedAt: Number.isFinite(Date.parse(value.consumedAt || '')) ? value.consumedAt : null,
    synthetic: true
  };
}
