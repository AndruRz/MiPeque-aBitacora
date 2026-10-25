import { useCallback, useState } from 'react';
import { CURIOSITIES } from '../helpers/curiosities';
import { useResource } from './useResource';
import { searchSpecies } from '../services/speciesService';

const normalize = (text) => text.trim().toLowerCase();

// Función estable para useResource: busca la especie en el catálogo por su nombre científico
async function resolveSpecies(name) {
  try {
    const { items } = await searchSpecies(name);
    return items.find((item) => normalize(item.scientificName) === normalize(name)) ?? null;
  } catch (error) {
    if (error.code === 'NETWORK') throw error;
    return null; // no está en el catálogo: la curiosidad se muestra sin foto ni ficha
  }
}

const randomIndex = (except) => {
  if (CURIOSITIES.length < 2) return 0;
  let next = Math.floor(Math.random() * CURIOSITIES.length);
  while (next === except) next = Math.floor(Math.random() * CURIOSITIES.length);
  return next;
};

/** Una curiosidad al azar; `another()` pasa a otra distinta. */
export function useCuriosity() {
  const [index, setIndex] = useState(() => randomIndex(-1));
  const entry = CURIOSITIES[index];
  const species = useResource(resolveSpecies, entry.name);
  const another = useCallback(() => setIndex((current) => randomIndex(current)), []);

  return { entry, species: species.data, loading: species.loading, error: species.error, retry: species.retry, another };
}
