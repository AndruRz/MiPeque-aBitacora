import { env } from '../../config/env.js';
import { fetchJson } from '../../utils/fetchJson.js';

const BASE_URL = 'https://xeno-canto.org/api/3/recordings';

export const isXenoCantoEnabled = () => Boolean(env.species.xenoCantoKey);

export async function searchRecordings(scientificName) {
  const [genus, epithet] = scientificName.split(/\s+/);
  if (!genus || !epithet) return [];

  const query = new URLSearchParams({
    query: `gen:${genus} sp:${epithet}`,
    key: env.species.xenoCantoKey,
  });

  const data = await fetchJson(`${BASE_URL}?${query}`, {
    source: 'Xeno-canto',
    headers: { 'User-Agent': env.species.userAgent },
  });
  return data?.recordings ?? [];
}
