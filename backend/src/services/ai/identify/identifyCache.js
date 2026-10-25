export function createIdentifyCache({ ttlMs, now = () => Date.now() }) {
  const entries = new Map();

  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return null;
      if (now() - entry.at > ttlMs) {
        entries.delete(key);
        return null;
      }
      return entry.value;
    },
    set(key, value) {
      entries.set(key, { at: now(), value });
    },
    clear() {
      entries.clear();
    },
  };
}
