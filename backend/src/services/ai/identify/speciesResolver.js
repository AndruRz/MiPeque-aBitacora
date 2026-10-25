import { autocompleteTaxa } from '../../species/inaturalist.client.js';
import { mapTaxonSummary } from '../../species/species.mapper.js';

const norm = (text) => String(text).trim().toLowerCase();
const genusOf = (name) => norm(name).split(/\s+/)[0];

export function pickSpecies(taxa, scientificName) {
  const species = taxa.filter((taxon) => taxon.rank === 'species');
  const exact = species.find((taxon) => norm(taxon.name) === norm(scientificName));
  if (exact) return exact;
  return species.find((taxon) => genusOf(taxon.name) === genusOf(scientificName)) ?? null;
}

export async function resolveCandidates(candidates, search = autocompleteTaxa) {
  const settled = await Promise.allSettled(
    candidates.map(async (candidate) => {
      const taxa = await search(candidate.scientificName, 8);
      const taxon = pickSpecies(taxa, candidate.scientificName);
      return taxon ? { candidate, taxon } : null;
    })
  );

  const failures = settled.filter((item) => item.status === 'rejected');
  if (candidates.length > 0 && failures.length === candidates.length) throw failures[0].reason;

  const seen = new Set();
  const suggestions = [];
  for (const item of settled) {
    if (item.status !== 'fulfilled' || !item.value) continue;
    const { candidate, taxon } = item.value;
    if (seen.has(taxon.id)) continue;
    seen.add(taxon.id);

    const summary = mapTaxonSummary(taxon);
    suggestions.push({
      speciesId: summary.id,
      scientificName: summary.scientificName,
      commonName: summary.commonName ?? null,
      confidence: candidate.confidence,
      photo: summary.photo,
      group: summary.group,
    });
  }
  return suggestions;
}
