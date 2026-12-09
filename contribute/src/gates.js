import {SWITCHES} from './constants.js';
import {HttpError} from './errors.js';

export function evaluateSignature(template, request) {
  const failures = [];
  if (!template || template.status !== 'active') failures.push('template_inactive');
  if (!template?.counselApproved) failures.push('counsel_approval_missing');
  if (template?.category === 'noncompete' || SWITCHES.ALLOW_NONCOMPETE_TEMPLATE) failures.push('noncompete_disabled');
  if (request?.jurisdiction !== template?.jurisdiction) failures.push('jurisdiction_mismatch');
  if (request?.classification !== template?.classification) failures.push('classification_mismatch');
  if (request?.electronicRecordConsent !== true) failures.push('electronic_record_consent_required');
  if (request?.intentToSign !== true) failures.push('intent_required');
  if (!request?.typedName) failures.push('typed_name_required');
  if (request?.prechecked) failures.push('prechecked_rejected');
  if (request?.contentHash !== template?.contentHash) failures.push('tampered_document');
  if (request?.clientTimestamp) failures.push('client_timestamp_ignored');
  return {
    ok: failures.length === 0,
    failures,
    legalEffect: false,
    grantsProjectAccess: false,
    label: 'NOT A LEGAL AGREEMENT'
  };
}

export function assertSignaturePersistable(evaluation) {
  if (!evaluation.ok || evaluation.legalEffect !== false) throw new HttpError(409, 'template_not_approved');
  throw new HttpError(409, 'signature_gate_closed');
}

export function evaluateAdverseAction(input) {
  const failures = [];
  if (input?.policyStatus !== 'counsel_approved') failures.push('policy_not_approved');
  if (!input?.standAloneDisclosure) failures.push('disclosure_required');
  if (!input?.writtenAuthorization) failures.push('authorization_required');
  if (input?.providerStatus && input.autoReject) failures.push('provider_cannot_auto_reject');
  if (!input?.humanAdjudication) failures.push('human_adjudication_required');
  if (!input?.individualizedReason) failures.push('individualized_reason_required');
  if (!input?.preAdverseDelivered) failures.push('pre_adverse_package_required');
  if (!input?.reportCopyDelivered) failures.push('report_copy_required');
  if (!input?.rightsSummaryDelivered) failures.push('rights_summary_required');
  if (!input?.disputeWindowElapsed) failures.push('dispute_window_open');
  if (input?.preAdverseActor && input.preAdverseActor === input.finalActor) failures.push('separation_of_duties');
  if (!input?.finalNoticeMetadata) failures.push('final_notice_required');
  return {ok: failures.length === 0 && input?.policyStatus === 'counsel_approved', failures, legalEffect: false, autoReject: false};
}
