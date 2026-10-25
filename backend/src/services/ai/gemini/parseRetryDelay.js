const toMs = (text) => {
  const match = /^(\d+(?:\.\d+)?)s$/.exec(String(text ?? '').trim());
  return match ? Math.ceil(Number(match[1]) * 1000) : null;
};

export function parseRetryDelay(response, body) {
  const header = Number(response.headers.get('retry-after'));
  if (Number.isFinite(header) && header > 0) return header * 1000;

  const details = body?.error?.details ?? [];
  for (const detail of details) {
    const ms = toMs(detail?.retryDelay);
    if (ms) return ms;
  }
  return null;
}
