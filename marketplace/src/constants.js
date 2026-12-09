export const AGREEMENT_VERSION = '2026-11-26-draft-not-counsel-approved';
export const STRIPE_API_VERSION = '2024-11-20.acacia';
export const STRIPE_ACCOUNT_MODEL = 'accounts_v1';
export const MAX_MONEY_CENTS = 100_000_000;
export const ABSOLUTE_SESSION_SECONDS = 8 * 60 * 60;
export const IDLE_SESSION_SECONDS = 15 * 60;
export const RECENT_AUTH_SECONDS = 15 * 60;
export const WEBHOOK_TOLERANCE_SECONDS = 300;
export const MAKER_RESPONSE_SECONDS = 48 * 60 * 60;
export const BODY_LIMIT = 64 * 1024;
export const UPLOAD_LIMIT = 1024 * 1024;

export const US_JURISDICTIONS = Object.freeze([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL',
  'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME',
  'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI',
  'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI',
  'WY', 'AS', 'GU', 'MP', 'PR', 'VI'
]);

export const GATES = Object.freeze({
  deployment: false,
  catalogPublication: false,
  inventoryPublication: false,
  checkout: false,
  liveStripe: false,
  realPii: false,
  outboundMessage: false,
  vendorCalls: false,
  taxLiabilitySelf: false,
  productionAccounts: false
});

export const FEE_POLICY = Object.freeze({
  bearer: 'maker',
  status: 'fixture_effective_not_approved',
  calculationBase: 'merchandise_plus_shipping',
  rounding: 'half_up',
  effectiveAt: 0,
  processingFee: 'estimated_separately_not_deducted',
  taxInTransfer: 'excluded',
  holdLanguage: 'transfer_delay',
  defaultBasisPoints: 800,
  defaultFlatFeeCents: 0
});

export const ROLES = Object.freeze(['BUYER', 'MAKER', 'ADMIN', 'SUPERADMIN']);

export const PERMISSIONS = Object.freeze({
  'buyer.orders.read': ['BUYER', 'ADMIN', 'SUPERADMIN'],
  'buyer.returns.write': ['BUYER'],
  'maker.studio.read': ['MAKER'],
  'maker.listings.write': ['MAKER'],
  'maker.listings.activate': ['MAKER', 'ADMIN', 'SUPERADMIN'],
  'maker.fulfillment.write': ['MAKER'],
  'maker.policy.write': ['MAKER'],
  'admin.queue.read': ['ADMIN', 'SUPERADMIN'],
  'admin.makers.approve': ['ADMIN', 'SUPERADMIN'],
  'admin.curation.write': ['ADMIN', 'SUPERADMIN'],
  'admin.refund.write': ['ADMIN', 'SUPERADMIN'],
  'admin.export.tax': ['ADMIN', 'SUPERADMIN'],
  'admin.commission.write': ['SUPERADMIN'],
  'admin.roles.write': ['SUPERADMIN']
});

export const AAL2_PERMISSIONS = new Set([
  'maker.listings.activate',
  'admin.makers.approve',
  'admin.curation.write',
  'admin.refund.write',
  'admin.export.tax',
  'admin.commission.write',
  'admin.roles.write'
]);
