export function resolveApiBase({env = typeof process !== 'undefined' ? process.env : {}, platform} = {}) {
  const configured = env?.EXPO_PUBLIC_API_BASE;
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/$/, '');
  }
  if (platform === 'android') return 'http://10.0.2.2:8787';
  return 'http://127.0.0.1:8787';
}
