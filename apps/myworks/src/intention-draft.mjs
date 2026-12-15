export const INTENTION_FIXTURE_VERSION = 'myworks-mw-03-intention-fixture-v1';
export const INTENTION_AUDIENCE_CONSENT_VERSION = 'myworks-intention-audience-v1';

export const INTENTION_AUDIENCES = Object.freeze([
  Object.freeze({
    id: 'PRIVATE',
    label: 'Private',
    description: 'Only this temporary app session. Nothing is sent or shared.'
  }),
  Object.freeze({
    id: 'GROUP_REVIEW',
    label: 'Group',
    description: 'An intended prayer-circle audience. A future authorized group and moderation review would still be required.'
  }),
  Object.freeze({
    id: 'PUBLIC_REVIEW',
    label: 'Public after review',
    description: 'An intended review audience only. This never publishes automatically.'
  })
]);

const AUDIENCE_IDS = new Set(INTENTION_AUDIENCES.map((item) => item.id));
const OPERATION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,99}$/;
const MAX_LOCAL_ITEMS = 10;
const MAX_OPERATIONS = 20;
const SHARING_SENSITIVE_PATTERNS = [
  /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i,
  /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/,
  /\b(?:confession|confessional|confessed)\b/i,
  /\b(?:medical record|patient id|social security)\b/i,
  /\b(?:abuse report|safeguarding report)\b/i
];

function emptyDraft() {
  return {
    editingId: null,
    text: '',
    audience: 'PRIVATE',
    displayNameRequested: false,
    audienceUnderstood: false,
    revision: 0,
    reviewedDraft: null
  };
}

function initialState() {
  return {
    phase: 'empty',
    message: 'No private session intention yet.',
    draft: emptyDraft(),
    items: [],
    selectedId: null,
    withdrawalPendingId: null,
    appliedOperations: [],
    lastSave: null
  };
}

function cloneItem(item) {
  return item ? {...item} : null;
}

function publicSnapshot(state) {
  const selectedItem = state.items.find((item) => item.localId === state.selectedId) || null;
  return Object.freeze({
    phase: state.phase,
    message: state.message,
    draft: Object.freeze({
      ...state.draft,
      reviewedDraft: state.draft.reviewedDraft
        ? Object.freeze({...state.draft.reviewedDraft})
        : null
    }),
    items: Object.freeze(state.items.map((item) => Object.freeze(cloneItem(item)))),
    selectedItem: selectedItem ? Object.freeze(cloneItem(selectedItem)) : null,
    withdrawalPendingId: state.withdrawalPendingId,
    saveResult: state.lastSave ? Object.freeze({...state.lastSave}) : null,
    fixtureVersion: INTENTION_FIXTURE_VERSION,
    consentVersion: INTENTION_AUDIENCE_CONSENT_VERSION,
    capabilities: Object.freeze({
      durableStorage: false,
      backendMutation: false,
      networkRequired: false,
      notificationScheduled: false,
      groupGrantAvailable: false,
      moderationAvailable: false,
      publicationAvailable: false,
      sharedFeedAvailable: false
    })
  });
}

function cleanText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function validationMessage(draft) {
  const text = cleanText(draft.text);
  if (text.length < 4) return 'Write an intention of at least 4 characters.';
  if (text.length > 800) return 'Keep this temporary intention to 800 characters or fewer.';
  if (!AUDIENCE_IDS.has(draft.audience)) return 'Choose an available audience.';
  return null;
}

function containsSharingSensitiveDetails(value) {
  return SHARING_SENSITIVE_PATTERNS.some((pattern) => pattern.test(value));
}

function reviewSignature(reviewedDraft, targetLocalId, version) {
  return JSON.stringify([
    targetLocalId || 'NEW_INTENTION',
    version,
    reviewedDraft.revision,
    reviewedDraft.consentVersion
  ]);
}

export function createIntentionDraftAdapter({reviewOutcome = 'SUCCESS', waitForReview = async () => {}} = {}) {
  if (!['SUCCESS', 'ERROR', 'DENIED'].includes(reviewOutcome)) {
    throw new Error('Unknown intention review fixture outcome.');
  }
  let state = initialState();
  let localCounter = 0;
  let generation = 0;
  let draftVersion = 0;

  function snapshot() {
    return publicSnapshot(state);
  }

  function updateDraft(patch, message = 'Intention updated in temporary app memory.') {
    state = {
      ...state,
      phase: 'empty',
      message,
      draft: {
        ...state.draft,
        ...patch,
        reviewedDraft: null
      },
      withdrawalPendingId: null
    };
    return snapshot();
  }

  function findItem(localId) {
    return state.items.find((item) => item.localId === localId) || null;
  }

  return {
    getState() {
      return snapshot();
    },
    openList() {
      state = {
        ...state,
        phase: state.items.length ? 'success' : 'empty',
        message: state.items.length
          ? 'Private intentions saved only for this app session.'
          : 'No private session intention yet.',
        selectedId: null,
        withdrawalPendingId: null
      };
      return snapshot();
    },
    start(localId = null) {
      const existing = localId ? findItem(String(localId)) : null;
      if (localId && !existing) throw new Error('Choose an available local intention.');
      draftVersion += 1;
      state = {
        ...state,
        phase: 'empty',
        message: existing
          ? 'Edit this private session intention, then review its audience again.'
          : 'Write a private intention. Nothing leaves this app session.',
        draft: existing ? {
          editingId: existing.localId,
          text: existing.text,
          audience: existing.requestedAudience,
          displayNameRequested: existing.displayNameRequested,
          audienceUnderstood: false,
          revision: existing.revision,
          reviewedDraft: null
        } : emptyDraft(),
        selectedId: existing?.localId || null,
        withdrawalPendingId: null
      };
      return snapshot();
    },
    setText(value) {
      draftVersion += 1;
      return updateDraft({
        text: String(value ?? '').slice(0, 800),
        audienceUnderstood: false
      });
    },
    setAudience(value) {
      if (!AUDIENCE_IDS.has(value)) throw new Error('Choose an available audience.');
      draftVersion += 1;
      return updateDraft(
        {audience: value, audienceUnderstood: false},
        'Audience preference changed. Confirm that it is not a sharing or publication action.'
      );
    },
    setDisplayNameRequested(value) {
      draftVersion += 1;
      return updateDraft({
        displayNameRequested: value === true,
        audienceUnderstood: false
      });
    },
    setAudienceUnderstood(value) {
      draftVersion += 1;
      return updateDraft({audienceUnderstood: value === true});
    },
    openVisibility() {
      const problem = validationMessage(state.draft);
      if (problem) {
        state = {...state, phase: 'error', message: problem};
        return snapshot();
      }
      draftVersion += 1;
      state = {
        ...state,
        phase: 'empty',
        message: 'Choose an intended audience. Effective visibility remains private in this fixture.',
        draft: {...state.draft, audienceUnderstood: false, reviewedDraft: null}
      };
      return snapshot();
    },
    async review() {
      const reviewGeneration = generation;
      const reviewDraftVersion = draftVersion;
      state = {
        ...state,
        phase: 'loading',
        message: 'Preparing a private local review.',
        withdrawalPendingId: null,
        draft: {...state.draft, reviewedDraft: null}
      };
      await waitForReview();

      if (generation !== reviewGeneration || draftVersion !== reviewDraftVersion) {
        return snapshot();
      }

      const problem = validationMessage(state.draft);
      if (problem) {
        state = {...state, phase: 'error', message: problem};
        return snapshot();
      }
      if (!state.draft.audienceUnderstood) {
        state = {
          ...state,
          phase: 'error',
          message: 'Confirm that the audience is a preference only and does not share or publish this intention.'
        };
        return snapshot();
      }
      if (state.draft.audience !== 'PRIVATE' && containsSharingSensitiveDetails(state.draft.text)) {
        state = {
          ...state,
          phase: 'denied',
          message: 'Local review stopped. Remove contact, confession, medical-record, or safeguarding details before considering any future audience.'
        };
        return snapshot();
      }
      if (reviewOutcome === 'DENIED') {
        state = {
          ...state,
          phase: 'denied',
          message: 'The local review fixture denied this audience choice. The private draft remains editable.'
        };
        return snapshot();
      }
      if (reviewOutcome === 'ERROR') {
        state = {
          ...state,
          phase: 'error',
          message: 'The local review fixture could not prepare this intention. The private draft remains editable.'
        };
        return snapshot();
      }

      const revision = state.draft.revision + 1;
      state = {
        ...state,
        phase: 'success',
        message: 'Local review prepared. Nothing was submitted, shared, or published.',
        draft: {
          ...state.draft,
          revision,
          reviewedDraft: {
            text: cleanText(state.draft.text),
            requestedAudience: state.draft.audience,
            effectiveVisibility: 'PRIVATE',
            displayNameRequested: state.draft.displayNameRequested,
            revision,
            consentVersion: INTENTION_AUDIENCE_CONSENT_VERSION,
            submitted: false,
            published: false,
            sharedFeedIncluded: false
          }
        }
      };
      return snapshot();
    },
    edit() {
      draftVersion += 1;
      state = {
        ...state,
        phase: 'empty',
        message: 'Edit this private intention, then review its audience again.',
        draft: {
          ...state.draft,
          audienceUnderstood: false,
          reviewedDraft: null
        },
        withdrawalPendingId: null
      };
      return snapshot();
    },
    save(operationId) {
      const normalizedId = String(operationId ?? '').trim();
      if (!OPERATION_ID.test(normalizedId)) throw new Error('A bounded local intention operation identifier is required.');
      const reviewedDraft = state.draft.reviewedDraft;
      const existingOperation = state.appliedOperations.find((item) => item.id === normalizedId);
      if (existingOperation) {
        if (reviewedDraft) {
          const replaySignature = reviewSignature(reviewedDraft, state.draft.editingId, draftVersion);
          if (existingOperation.signature !== replaySignature) {
            throw new Error('This local intention operation identifier conflicts with different settings.');
          }
        } else if (existingOperation.draftVersion !== draftVersion) {
          throw new Error('This local intention operation identifier conflicts with different settings.');
        }
        state = {...state, lastSave: existingOperation.result};
        return snapshot();
      }
      if (!reviewedDraft) throw new Error('Review this intention before saving it for the session.');

      const signature = reviewSignature(reviewedDraft, state.draft.editingId, draftVersion);

      const existing = state.draft.editingId ? findItem(state.draft.editingId) : null;
      const localId = existing?.localId || `local-intention-${++localCounter}`;
      const item = {
        localId,
        text: reviewedDraft.text,
        requestedAudience: reviewedDraft.requestedAudience,
        effectiveVisibility: 'PRIVATE',
        displayNameRequested: reviewedDraft.displayNameRequested,
        revision: existing ? existing.revision + 1 : 1,
        submitted: false,
        published: false,
        durableStorage: false,
        sharedFeedIncluded: false,
        reminderScheduled: false
      };
      const items = existing
        ? state.items.map((candidate) => candidate.localId === localId ? item : candidate)
        : [...state.items, item].slice(-MAX_LOCAL_ITEMS);
      const result = {
        operationId: normalizedId,
        localId,
        revision: item.revision
      };
      const retainedIds = new Set(items.map((candidate) => candidate.localId));
      const retainedOperations = state.appliedOperations.filter((operation) => (
        retainedIds.has(operation.result.localId)
      ));
      state = {
        ...state,
        phase: 'success',
        message: 'Intention saved only for this app session. It remains private and excluded from shared feeds.',
        items,
        selectedId: localId,
        withdrawalPendingId: null,
        draft: {
          ...state.draft,
          editingId: localId,
          revision: item.revision,
          audienceUnderstood: false,
          reviewedDraft: null
        },
        appliedOperations: [...retainedOperations, {
          id: normalizedId,
          signature,
          draftVersion,
          result
        }].slice(-MAX_OPERATIONS),
        lastSave: result
      };
      return snapshot();
    },
    open(localId) {
      const item = findItem(String(localId ?? ''));
      if (!item) throw new Error('Choose an available local intention.');
      state = {
        ...state,
        phase: 'success',
        message: 'Private session intention. Nothing was submitted or published.',
        selectedId: item.localId,
        withdrawalPendingId: null
      };
      return snapshot();
    },
    requestWithdrawal(localId) {
      const item = findItem(String(localId ?? state.selectedId ?? ''));
      if (!item) throw new Error('Choose an available local intention.');
      state = {
        ...state,
        phase: 'empty',
        message: 'Confirm to clear this intention from temporary app memory.',
        selectedId: item.localId,
        withdrawalPendingId: item.localId
      };
      return snapshot();
    },
    cancelWithdrawal() {
      state = {
        ...state,
        phase: state.selectedId ? 'success' : 'empty',
        message: 'Clear cancelled. The private session intention remains available.',
        withdrawalPendingId: null
      };
      return snapshot();
    },
    confirmWithdrawal() {
      if (!state.withdrawalPendingId) throw new Error('Request a local clear before confirming it.');
      const removedId = state.withdrawalPendingId;
      const items = state.items.filter((item) => item.localId !== removedId);
      draftVersion += 1;
      state = {
        ...state,
        phase: 'success',
        message: 'Private session intention cleared. No server withdrawal or publication action occurred.',
        items,
        selectedId: null,
        withdrawalPendingId: null,
        draft: state.draft.editingId === removedId ? emptyDraft() : state.draft,
        appliedOperations: state.appliedOperations.filter((operation) => (
          operation.result.localId !== removedId
        )),
        lastSave: state.lastSave?.localId === removedId ? null : state.lastSave
      };
      return snapshot();
    },
    reset() {
      generation += 1;
      draftVersion = 0;
      state = initialState();
      localCounter = 0;
      return snapshot();
    }
  };
}
