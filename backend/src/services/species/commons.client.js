import { env } from '../../config/env.js';
import { fetchJson } from '../../utils/fetchJson.js';

const BASE_URL = 'https://commons.wikimedia.org/w/api.php';

async function searchFiles(query, limit) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    generator: 'search',
    gsrnamespace: '6', // espacio "Archivo"
    gsrlimit: String(limit),
    gsrsearch: query,
    prop: 'videoinfo',
    viprop: 'url|mime|derivatives|extmetadata',
    viurlwidth: '640', // miniatura (poster) del video
  });

  const data = await fetchJson(`${BASE_URL}?${params}`, {
    source: 'Wikimedia Commons',
    headers: { 'User-Agent': env.species.userAgent },
    allowNotFound: true,
  });
  return data?.query?.pages ?? [];
}

/**
 * Videos con licencia abierta de Wikimedia Commons.
 * Primero busca por categoría (en Commons cada especie tiene la suya con el nombre científico);
 * si no hay nada, busca el nombre científico en el texto de los archivos.
 */
export async function searchVideos(scientificName, limit = 6) {
  const name = String(scientificName ?? '').replace(/["\\]/g, '').trim();
  if (!name) return [];

  const byCategory = await searchFiles(`incategory:"${name}" filetype:video`, limit);
  if (byCategory.length > 0) return byCategory;

  return searchFiles(`"${name}" filetype:video`, limit);
}
