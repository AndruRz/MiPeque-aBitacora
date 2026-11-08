import { env } from '../../config/env.js';
import { createThrottle } from '../../utils/createThrottle.js';
import { fetchJson } from '../../utils/fetchJson.js';

const BASE_URL = 'https://api.inaturalist.org/v1';
const waitTurn = createThrottle(50, 60000);

async function get(path, params = {}) {
  const query = new URLSearchParams({ locale: env.species.inatLocale, ...params });
  await waitTurn();
  return fetchJson(`${BASE_URL}${path}?${query}`, {
    source: 'iNaturalist',
    headers: { 'User-Agent': env.species.userAgent },
    allowNotFound: true,
  });
}

export async function autocompleteTaxa(text, perPage = 15) {
  const data = await get('/taxa/autocomplete', {
    q: text,
    per_page: String(perPage),
    preferred_place_id: String(env.species.inatPlaceId),
    is_active: 'true',
  });
  return data?.results ?? [];
}

export async function getTaxon(id) {
  const data = await get(`/taxa/${id}`, { preferred_place_id: String(env.species.inatPlaceId) });
  return data?.results?.[0] ?? null;
}

export async function getSpeciesCounts({ iconicTaxa, page, perPage, near }) {
  const params = {
    preferred_place_id: String(env.species.inatPlaceId),
    verifiable: 'true',
    page: String(page),
    per_page: String(perPage),
  };
  if (near) {
    params.lat = String(near.lat);
    params.lng = String(near.lng);
    params.radius = String(near.radiusKm);
  } else {
    params.place_id = String(env.species.inatPlaceId);
  }
  if (iconicTaxa) params.iconic_taxa = iconicTaxa;
  const data = await get('/observations/species_counts', params);
  return { results: data?.results ?? [], total: data?.total_results ?? 0 };
}

export async function getObservationsWithSounds(taxonId, perPage = 10) {
  const data = await get('/observations', {
    taxon_id: String(taxonId),
    sounds: 'true',
    verifiable: 'true',
    order_by: 'votes',
    per_page: String(perPage),
  });
  return data?.results ?? [];
}
