import {
  d1DailyCapacityHttpError,
  d1DailyCapacityUnavailableHttpError
} from './http.js';

const MIN_TTL_SECONDS = 60;
const MAX_TTL_SECONDS = 300;
const DEFAULT_TTL_SECONDS = 120;

function boundedTtlSeconds(value) {
  const seconds = Number(value);
  if (!Number.isSafeInteger(seconds) || seconds < MIN_TTL_SECONDS || seconds > MAX_TTL_SECONDS) {
    throw new TypeError('D1 initialization capacity breaker TTL is invalid');
  }
  return seconds;
}

function currentTime(now) {
  const value = Number(now());
  return Number.isFinite(value) ? value : Date.now();
}

export function createD1InitializationCapacityBreaker({
  ttlSeconds = DEFAULT_TTL_SECONDS,
  now = () => Date.now()
} = {}) {
  if (typeof now !== 'function') throw new TypeError('D1 initialization capacity breaker clock is invalid');
  const ttlMilliseconds = boundedTtlSeconds(ttlSeconds) * 1_000;
  let blockedUntil = 0;
  let retryUntil = 0;

  function reset() {
    blockedUntil = 0;
    retryUntil = 0;
  }

  async function run(initialize) {
    if (typeof initialize !== 'function') {
      throw new TypeError('D1 initialization capacity breaker requires an initializer');
    }
    const checkedAt = currentTime(now);
    if (blockedUntil && checkedAt < blockedUntil) {
      const remaining = Math.ceil((retryUntil - checkedAt) / 1_000);
      throw d1DailyCapacityUnavailableHttpError(Math.max(1, Math.min(86_400, remaining)));
    }
    if (blockedUntil) reset();
    try {
      const result = await initialize();
      reset();
      return result;
    } catch (error) {
      const failedAt = currentTime(now);
      const capacity = d1DailyCapacityHttpError(error, failedAt);
      if (capacity) {
        blockedUntil = failedAt + ttlMilliseconds;
        retryUntil = failedAt + (capacity.details.retry_after * 1_000);
      }
      throw error;
    }
  }

  return Object.freeze({run, reset});
}

