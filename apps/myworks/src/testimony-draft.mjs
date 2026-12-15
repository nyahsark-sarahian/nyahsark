export const TESTIMONY_FIXTURE_VERSION = 'myworks-mw-06-fixture-v1';
export const TESTIMONY_CONSENT_VERSION = 'myworks-testimony-consent-v1';

export const TESTIMONY_AUDIENCES = Object.freeze([
  Object.freeze({
    id: 'PRIVATE',
    label: 'Private draft',
    description: 'Only in this temporary app session. Nothing is sent, durably stored, or published.'
  }),
  Object.freeze({
    id: 'PARISH_REVIEW',
    label: 'Parish editorial review',
    description: 'An intended audience only. A future, separate authorized review would still be required.'
  }),
  Object.freeze({
    id: 'PUBLIC_REVIEW',
    label: 'Public testimony consideration',
    description: 'An intended audience only. This does not submit, approve, or publish the testimony.'
  })
]);

const AUDIENCE_IDS = new Set(TESTIMONY_AUDIENCES.map((item) => item.id));
const SENSITIVE_DETAIL_PATTERNS = [
  /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i,
  /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/,
  /\b(?:confession|confessional|confessed)\b/i,
  /\b(?:medical record|patient id|diagnosis details|social security)\b/i,
  /\b(?:abuse report|safeguarding report)\b/i
];

function initialDraft() {
  return {
    title: '',
    transcript: '',
    audience: 'PRIVATE',
    consentToDraft: false,
    consentToAudience: false,
    rightsConfirmed: false,
    withdrawalPending: false,
    revision: 0,
    phase: 'empty',
    message: 'Start a private draft. Nothing is recorded, sent, durably stored, or published.',
    reviewedDraft: null
  };
}

function publicSnapshot(state) {
  return Object.freeze({
    ...state,
    reviewedDraft: state.reviewedDraft ? Object.freeze({...state.reviewedDraft}) : null,
    fixtureVersion: TESTIMONY_FIXTURE_VERSION,
    consentVersion: TESTIMONY_CONSENT_VERSION,
    recordingStarted: false,
    aiPromptUse: false,
    submitted: false,
    published: false,
    durableStorage: false,
    editable: true,
    withdrawable: true
  });
}

function containsSensitiveDetails(value) {
  return SENSITIVE_DETAIL_PATTERNS.some((pattern) => pattern.test(value));
}

function validationMessage(state) {
  const title = state.title.trim();
  const transcript = state.transcript.trim();
  if (title.length < 5) return 'Add a title of at least 5 characters.';
  if (title.length > 120) return 'Keep the title to 120 characters or fewer.';
  if (transcript.length < 40) return 'Write at least 40 characters so you can review the testimony in context.';
  if (transcript.length > 4000) return 'Keep this temporary draft to 4,000 characters or fewer.';
  if (!AUDIENCE_IDS.has(state.audience)) return 'Choose an available audience.';
  if (!state.consentToDraft) return 'Confirm that the speaker consents to creating this draft.';
  if (!state.consentToAudience) return 'Confirm that the selected audience is understood as a review preference only.';
  if (!state.rightsConfirmed) return 'Confirm that you are the speaker or are authorized to edit this testimony.';
  return null;
}

export function createTestimonyDraftAdapter({reviewOutcome = 'SUCCESS', waitForReview = async () => {}} = {}) {
  if (!['SUCCESS', 'ERROR', 'DENIED'].includes(reviewOutcome)) {
    throw new Error('Unknown testimony review fixture outcome.');
  }
  let state = initialDraft();

  function update(patch) {
    state = {
      ...state,
      ...patch,
      phase: 'empty',
      message: 'Draft updated locally. Review it before any future publication request.',
      withdrawalPending: false,
      reviewedDraft: null
    };
    return publicSnapshot(state);
  }

  return {
    getState() {
      return publicSnapshot(state);
    },
    setTitle(value) {
      return update({title: String(value ?? '')});
    },
    setTranscript(value) {
      return update({transcript: String(value ?? '')});
    },
    setAudience(value) {
      if (!AUDIENCE_IDS.has(value)) throw new Error('Choose an available audience.');
      return update({audience: value, consentToAudience: false});
    },
    setConsent(name, value) {
      if (!['consentToDraft', 'consentToAudience', 'rightsConfirmed'].includes(name)) {
        throw new Error('Unknown testimony consent.');
      }
      return update({[name]: value === true});
    },
    async review() {
      state = {
        ...state,
        phase: 'loading',
        message: 'Reviewing this temporary draft on this device.',
        withdrawalPending: false,
        reviewedDraft: null
      };
      await waitForReview();

      const problem = validationMessage(state);
      if (problem) {
        state = {...state, phase: 'error', message: problem};
        return publicSnapshot(state);
      }

      if (containsSensitiveDetails(`${state.title}\n${state.transcript}`) || reviewOutcome === 'DENIED') {
        state = {
          ...state,
          phase: 'denied',
          message: 'Local review stopped. Remove contact, confession, medical, or safeguarding details and use the appropriate protected pastoral channel.'
        };
        return publicSnapshot(state);
      }

      if (reviewOutcome === 'ERROR') {
        state = {
          ...state,
          phase: 'error',
          message: 'The local review fixture could not prepare this draft. Your in-memory text is still editable.'
        };
        return publicSnapshot(state);
      }

      const revision = state.revision + 1;
      state = {
        ...state,
        revision,
        phase: 'success',
        message: 'Local review prepared. Nothing was sent, durably stored, recorded, or published.',
        reviewedDraft: {
          title: state.title.trim(),
          transcript: state.transcript.trim(),
          audience: state.audience,
          revision,
          consentVersion: TESTIMONY_CONSENT_VERSION,
          speakerApproved: true,
          publicationAuthorized: false,
          submitted: false,
          published: false
        }
      };
      return publicSnapshot(state);
    },
    edit() {
      state = {
        ...state,
        phase: 'empty',
        message: 'Correct the testimony, then review every consent choice again.',
        consentToDraft: false,
        consentToAudience: false,
        rightsConfirmed: false,
        withdrawalPending: false,
        reviewedDraft: null
      };
      return publicSnapshot(state);
    },
    requestWithdrawal() {
      state = {
        ...state,
        phase: 'empty',
        message: 'Confirm withdrawal to clear this temporary draft from app memory.',
        withdrawalPending: true
      };
      return publicSnapshot(state);
    },
    cancelWithdrawal() {
      state = {
        ...state,
        phase: state.reviewedDraft ? 'success' : 'empty',
        message: 'Withdrawal cancelled. The temporary draft remains editable in this app session.',
        withdrawalPending: false
      };
      return publicSnapshot(state);
    },
    confirmWithdrawal() {
      if (!state.withdrawalPending) throw new Error('Request withdrawal before confirming it.');
      state = {
        ...initialDraft(),
        phase: 'success',
        message: 'Temporary draft withdrawn and cleared. Nothing had been submitted or published.'
      };
      return publicSnapshot(state);
    },
    reset() {
      state = initialDraft();
      return publicSnapshot(state);
    }
  };
}
