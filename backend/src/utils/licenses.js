const CC_VERSION = '4.0';

export function describeLicense(code) {
  const normalized = String(code ?? '').toLowerCase().trim();
  if (!normalized) return null;

  if (normalized === 'cc0') {
    return { code: 'cc0', label: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' };
  }

  const match = normalized.match(/^cc-(by(?:-nc)?(?:-sa|-nd)?)$/);
  if (!match) return null;

  return {
    code: normalized,
    label: `CC ${match[1].toUpperCase()}`,
    url: `https://creativecommons.org/licenses/${match[1]}/${CC_VERSION}/`,
  };
}

export function licenseFromUrl(url) {
  const match = String(url ?? '').match(/creativecommons\.org\/licenses\/([a-z-]+)\//i);
  if (!match) return null;
  return describeLicense(`cc-${match[1].toLowerCase()}`);
}
