export function createThrottle(maxRequests, windowMs) {
  const stamps = [];
  let chain = Promise.resolve();

  const acquire = async () => {
    for (;;) {
      const now = Date.now();
      while (stamps.length && now - stamps[0] >= windowMs) stamps.shift();
      if (stamps.length < maxRequests) {
        stamps.push(now);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, stamps[0] + windowMs - now));
    }
  };

  return () => {
    chain = chain.then(acquire);
    return chain;
  };
}
