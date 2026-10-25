const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function createPersonLimiter({ perMinute, perDay, now = () => Date.now() }) {
  const stamps = new Map();

  const recent = (uid) => {
    const current = now();
    const list = (stamps.get(uid) ?? []).filter((time) => current - time < DAY_MS);
    stamps.set(uid, list);
    return list;
  };

  return {
    check(uid) {
      const list = recent(uid);
      const lastMinute = list.filter((time) => now() - time < MINUTE_MS).length;
      return lastMinute < perMinute && list.length < perDay;
    },
    hit(uid) {
      recent(uid).push(now());
    },
    clear() {
      stamps.clear();
    },
  };
}
