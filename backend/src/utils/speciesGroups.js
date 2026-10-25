export const SPECIES_GROUPS = Object.freeze({
  aves: 'Aves',
  mamiferos: 'Mammalia',
  reptiles: 'Reptilia',
  anfibios: 'Amphibia',
  insectos: 'Insecta',
  plantas: 'Plantae',
  hongos: 'Fungi',
  peces: 'Actinopterygii',
});

export const SPECIES_GROUP_KEYS = Object.freeze(Object.keys(SPECIES_GROUPS));

const BY_ICONIC_NAME = Object.freeze(
  Object.fromEntries(Object.entries(SPECIES_GROUPS).map(([key, iconic]) => [iconic, key]))
);

export const groupFromIconicName = (iconicName) => BY_ICONIC_NAME[iconicName] ?? null;
