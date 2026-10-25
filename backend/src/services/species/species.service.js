import { notFound } from '../../utils/AppError.js';
import { describeConservation } from '../../utils/conservation.js';
import { SPECIES_GROUPS } from '../../utils/speciesGroups.js';
import * as commons from './commons.client.js';
import * as inaturalist from './inaturalist.client.js';
import * as wikipedia from './wikipedia.client.js';
import * as xenoCanto from './xenoCanto.client.js';
import { cached } from './speciesCache.service.js';
import {
  MAX_SOUNDS_PER_SPECIES,
  mapCommonsVideos,
  mapDescription,
  mapFacts,
  mapInaturalistSounds,
  mapPhotos,
  mapSources,
  mapTaxonDetail,
  mapTaxonSummary,
  mapXenoCantoSounds,
} from './species.mapper.js';

const LIST_PAGE_SIZE = 20;

const normalizeText = (text) => text.trim().toLowerCase().replace(/\s+/g, ' ');

const loadTaxon = (id) =>
  cached(`taxon:${id}`, {}, async () => {
    const taxon = await inaturalist.getTaxon(id);
    if (!taxon) throw notFound('No encontramos esa especie');
    return taxon;
  });

const loadWikipedia = (scientificName) =>
  cached(`wikipedia-es:${scientificName.toLowerCase()}`, {}, () =>
    wikipedia.getSpanishSummary(scientificName).catch(() => null)
  );

// Si Wikipedia falla no se guarda nada en caché (el error queda fuera) y la ficha sale sin esta parte
const loadFacts = (scientificName) =>
  cached(`wikipedia-facts-es:${scientificName.toLowerCase()}`, {}, async () =>
    mapFacts(await wikipedia.getSpanishFullText(scientificName))
  ).catch(() => []);

/** Lanza 404 si la especie no existe en iNaturalist (lo usa el foro antes de aceptar un comentario). */
export async function ensureSpeciesExists(id) {
  await loadTaxon(id);
}

/** Datos básicos + estado de conservación de una especie (los usan los avistamientos). Lanza 404 si no existe. */
export async function getSpeciesBrief(id) {
  const taxon = await loadTaxon(id);
  return { summary: mapTaxonSummary(taxon), conservation: describeConservation(taxon.conservation_status) };
}

export async function listSpecies({ group, page }) {
  const iconicTaxa = group ? SPECIES_GROUPS[group] : undefined;

  return cached(`list:${group ?? 'todos'}:${page}`, { ttlDays: 1 }, async () => {
    const { results, total } = await inaturalist.getSpeciesCounts({
      iconicTaxa,
      page,
      perPage: LIST_PAGE_SIZE,
    });

    return {
      items: results.filter(({ taxon }) => taxon?.rank === 'species').map(({ taxon }) => mapTaxonSummary(taxon)),
      page,
      hasMore: page * LIST_PAGE_SIZE < total,
    };
  });
}

export async function searchSpecies(text) {
  const key = normalizeText(text);

  return cached(`search:${key}`, { ttlDays: 1, persist: false }, async () => {
    const taxa = await inaturalist.autocompleteTaxa(key);
    return { items: taxa.filter((taxon) => taxon.is_active !== false).map(mapTaxonSummary) };
  });
}

export async function getSpecies(id) {
  const taxon = await loadTaxon(id);
  const [wikipediaSummary, facts] = await Promise.all([loadWikipedia(taxon.name), loadFacts(taxon.name)]);
  const description = mapDescription(wikipediaSummary, taxon);

  return {
    ...mapTaxonDetail(taxon),
    description,
    facts,
    sources: mapSources(taxon, description),
  };
}

export async function getSpeciesMedia(id) {
  const taxon = await loadTaxon(id);

  // Un fallo de Commons no debe tumbar las fotos: sin videos, y sin guardar el fallo en caché
  const videos = await cached(`videos:${id}`, { ttlDays: 7 }, async () =>
    mapCommonsVideos(await commons.searchVideos(taxon.name))
  ).catch(() => []);

  return { photos: mapPhotos(taxon), videos };
}

export async function getSpeciesSounds(id) {
  const taxon = await loadTaxon(id);

  return cached(`sounds:${id}`, { ttlDays: 7 }, async () => {
    const sounds = [];

    if (xenoCanto.isXenoCantoEnabled()) {
      const recordings = await xenoCanto.searchRecordings(taxon.name).catch(() => []);
      sounds.push(...mapXenoCantoSounds(recordings));
    }

    if (sounds.length < MAX_SOUNDS_PER_SPECIES) {
      const observations = await inaturalist.getObservationsWithSounds(id).catch(() => []);
      sounds.push(...mapInaturalistSounds(observations));
    }

    return { sounds: sounds.slice(0, MAX_SOUNDS_PER_SPECIES) };
  });
}
