import { env } from '../../config/env.js';
import { fetchJson } from '../../utils/fetchJson.js';

const BASE_URL = 'https://es.wikipedia.org/api/rest_v1/page/summary';
const API_URL = 'https://es.wikipedia.org/w/api.php';

/**
 * Texto completo del artículo en español, sin HTML y con los títulos de sección
 * escritos como "== Título ==". Devuelve null si el artículo no existe.
 */
export async function getSpanishFullText(scientificName) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    prop: 'extracts',
    explaintext: '1',
    exsectionformat: 'wiki',
    redirects: '1',
    titles: scientificName,
  });

  const data = await fetchJson(`${API_URL}?${params}`, {
    source: 'Wikipedia',
    headers: { 'User-Agent': env.species.userAgent },
    allowNotFound: true,
  });

  const page = data?.query?.pages?.[0];
  if (!page || page.missing || !page.extract) return null;
  return page.extract;
}

export async function getSpanishSummary(scientificName) {
  const title = encodeURIComponent(scientificName.replace(/\s+/g, '_'));
  const data = await fetchJson(`${BASE_URL}/${title}?redirect=true`, {
    source: 'Wikipedia',
    headers: { 'User-Agent': env.species.userAgent },
    allowNotFound: true,
  });

  if (!data || data.type === 'disambiguation' || !data.extract) return null;

  return {
    text: data.extract,
    url: data.content_urls?.desktop?.page ?? `https://es.wikipedia.org/wiki/${title}`,
    title: data.title,
  };
}
