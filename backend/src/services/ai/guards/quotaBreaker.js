const DEFAULT_PAUSE_MS = 60 * 1000;

export function createQuotaBreaker(now = () => Date.now()) {
  let pausedUntil = 0;

  return {
    trip(retryAfterMs) {
      const wait = retryAfterMs && retryAfterMs > 0 ? retryAfterMs : DEFAULT_PAUSE_MS;
      pausedUntil = now() + wait;
      return pausedUntil;
    },
    isOpen() {
      return now() < pausedUntil;
    },
    remainingMs() {
      return Math.max(0, pausedUntil - now());
    },
    reset() {
      pausedUntil = 0;
    },
  };
}

export const quotaBreaker = createQuotaBreaker();
