import {assertNativeApiPath} from './native-api-guard.mjs';

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export function createJsonClient({baseUrl, fetchImpl = fetch, headers: extraHeaders} = {}) {
  const root = String(baseUrl || '').replace(/\/$/, '');
  if (!root) throw new Error('API base URL is required');

  return {
    async json(path, init = {}, requestHeaders = extraHeaders) {
      assertNativeApiPath(path);
      const headers = {
        Accept: 'application/json',
        ...(init.body ? {'Content-Type': 'application/json'} : {}),
        ...requestHeaders,
        ...init.headers
      };
      const response = await fetchImpl(`${root}${path}`, {...init, headers});
      const payload = await readJson(response);
      if (!response.ok) {
        const error = new Error(payload.error || `Request failed (${response.status})`);
        error.status = response.status;
        error.payload = payload;
        throw error;
      }
      return payload;
    }
  };
}
