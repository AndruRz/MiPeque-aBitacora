export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_DEBOUNCE_MS = 300;

export const SPECIES_GROUPS = [
  { id: 'todos', label: 'Todos', icon: '✨' },
  { id: 'aves', label: 'Aves', icon: '🐦' },
  { id: 'mamiferos', label: 'Mamíferos', icon: '🦊' },
  { id: 'reptiles', label: 'Reptiles', icon: '🦎' },
  { id: 'anfibios', label: 'Anfibios', icon: '🐸' },
  { id: 'insectos', label: 'Insectos', icon: '🐛' },
  { id: 'plantas', label: 'Plantas', icon: '🌿' },
  { id: 'hongos', label: 'Hongos', icon: '🍄' },
  { id: 'peces', label: 'Peces', icon: '🐟' },
];

export const RANK_LABELS = {
  kingdom: 'Reino',
  phylum: 'Filo',
  class: 'Clase',
  order: 'Orden',
  family: 'Familia',
  genus: 'Género',
};

export const CONSERVATION_TONES = {
  LC: 'safe',
  NT: 'watch',
  VU: 'warn',
  EN: 'danger',
  CR: 'critical',
  EW: 'critical',
  EX: 'critical',
  DD: 'neutral',
  NE: 'neutral',
};

const FALLBACK_ICON = '🌎';

export const capitalize = (text = '') => text.charAt(0).toUpperCase() + text.slice(1);

export const displayName = (species) => capitalize(species?.commonName || species?.scientificName || '');

export const groupIcon = (groupId) => SPECIES_GROUPS.find((group) => group.id === groupId)?.icon ?? FALLBACK_ICON;

export function buildSources(species, sounds = [], videos = []) {
  const sources = [...(species?.sources ?? [])];
  const known = new Set(sources.map((source) => source.name));

  if (sounds.some((sound) => sound.source === 'Xeno-canto') && !known.has('Xeno-canto')) {
    sources.push({ name: 'Xeno-canto', url: 'https://xeno-canto.org' });
  }
  if (videos.length > 0 && !known.has('Wikimedia Commons')) {
    sources.push({ name: 'Wikimedia Commons', url: 'https://commons.wikimedia.org' });
  }
  return sources;
}

/** Nombre del primer ancestro de ese rango (familia, género...) o null. */
export function classificationName(species, rank) {
  const item = species?.classification?.find((entry) => entry.rank === rank);
  return item ? capitalize(item.commonName || item.scientificName) : null;
}
