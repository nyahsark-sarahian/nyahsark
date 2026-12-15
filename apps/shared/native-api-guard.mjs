const ALLOWED = [
  /^\/api\/offertory(?:\/|$|\?)/,
  /^\/api\/rosary(?:\/|$|\?)/,
  /^\/api\/myworks(?:\/|$|\?)/,
  /^\/api\/parish-assistance(?:\/|$|\?)/
];

const REFUSED = [
  /^\/api\/app(?:\/|$|\?)/,
  /^\/api\/customer(?:\/|$|\?)/,
  /^\/api\/cart(?:\/|$|\?)/,
  /^\/api\/admin(?:\/|$|\?)/,
  /^\/api\/family(?:\/|$|\?)/,
  /^\/api\/artisan(?:\/|$|\?)/,
  /^\/api\/rosary\/memorial\/checkout(?:\/|$|\?)/,
  /^\/api\/rosary\/organizations(?:\/|$|\?)/,
  /^\/api\/parish-assistance\/taxonomy(?:\/|$|\?)/,
  /^\/api\/parish-assistance\/intake(?:\/|$|\?)/,
  /^\/api\/parish-assistance\/delegations(?:\/|$|\?)/,
  /^\/api\/parish-assistance\/responders(?:\/|$|\?)/,
  /^\/api\/myworks\/charity-gifts(?:\/|$|\?)/
];

export const NATIVE_WEBSITE_API_REFUSAL =
  'Native apps refuse website Worker paths from 0158-0176. Stay on /api/offertory, /api/rosary, /api/myworks, or /api/parish-assistance.';

export function assertNativeApiPath(path) {
  const raw = String(path || '');
  const pathname = raw.split('?')[0];
  if (!pathname.startsWith('/api/')) {
    const error = new Error(NATIVE_WEBSITE_API_REFUSAL);
    error.status = 400;
    throw error;
  }
  if (REFUSED.some((pattern) => pattern.test(pathname))) {
    const error = new Error(NATIVE_WEBSITE_API_REFUSAL);
    error.status = 400;
    throw error;
  }
  if (!ALLOWED.some((pattern) => pattern.test(pathname))) {
    const error = new Error(NATIVE_WEBSITE_API_REFUSAL);
    error.status = 400;
    throw error;
  }
  return pathname;
}
