import { describeConservation } from '../../utils/conservation.js';
import { groupFromIconicName } from '../../utils/speciesGroups.js';
import { describeLicense, licenseFromUrl } from '../../utils/licenses.js';
import { stripHtml } from '../../utils/stripHtml.js';

const CLASSIFICATION_RANKS = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus'];
const QUALITY_ORDER = { A: 0, B: 1, C: 2, D: 3, E: 4 };
const MAX_PHOTOS = 5;
const MAX_SOUNDS = 3;
const TILES_URL = 'https://api.inaturalist.org/v1';

const thumbnailOf = (photo) => {
  if (!photo?.license_code) return null;
  return {
    thumb: photo.square_url ?? photo.url,
    medium: photo.medium_url ?? photo.square_url ?? photo.url,
  };
};

export function mapTaxonSummary(taxon) {
  return {
    id: taxon.id,
    scientificName: taxon.name,
    commonName: taxon.preferred_common_name ?? null,
    rank: taxon.rank,
    group: groupFromIconicName(taxon.iconic_taxon_name),
    photo: thumbnailOf(taxon.default_photo),
  };
}

export function mapTaxonDetail(taxon) {
  const classification = (taxon.ancestors ?? [])
    .filter((ancestor) => CLASSIFICATION_RANKS.includes(ancestor.rank))
    .map((ancestor) => ({
      rank: ancestor.rank,
      scientificName: ancestor.name,
      commonName: ancestor.preferred_common_name ?? null,
    }));

  return {
    ...mapTaxonSummary(taxon),
    classification,
    conservation: describeConservation(taxon.conservation_status),
    observationsCount: taxon.observations_count ?? 0,
    map: {
      rangeTileUrl: `${TILES_URL}/taxon_ranges/${taxon.id}/{z}/{x}/{y}.png`,
      observationsTileUrl: `${TILES_URL}/points/{z}/{x}/{y}.png?taxon_id=${taxon.id}`,
      attribution: 'iNaturalist',
    },
  };
}

export function mapDescription(wikipedia, taxon) {
  if (wikipedia) {
    return { text: wikipedia.text, language: 'es', source: 'Wikipedia', url: wikipedia.url };
  }

  const fallback = stripHtml(taxon.wikipedia_summary);
  if (fallback) {
    return { text: fallback, language: 'en', source: 'Wikipedia', url: taxon.wikipedia_url ?? null };
  }

  return null;
}

export function mapSources(taxon, description) {
  const sources = [{ name: 'iNaturalist', url: `https://www.inaturalist.org/taxa/${taxon.id}` }];
  if (description?.url) sources.push({ name: 'Wikipedia', url: description.url });
  return sources;
}

const mapPhoto = (entry) => {
  const photo = entry?.photo ?? entry;
  const license = describeLicense(photo?.license_code);
  if (!photo || !license) return null;
  return {
    id: photo.id,
    url: photo.medium_url ?? photo.large_url ?? photo.url,
    largeUrl: photo.large_url ?? photo.medium_url ?? photo.url,
    author: photo.attribution ?? null,
    license,
    pageUrl: photo.native_page_url ?? null,
  };
};

export function mapPhotos(taxon) {
  const candidates = [...(taxon.taxon_photos ?? [])];
  if (taxon.default_photo) candidates.unshift(taxon.default_photo);

  const seen = new Set();
  const photos = [];
  for (const candidate of candidates) {
    const photo = mapPhoto(candidate);
    if (!photo?.url || seen.has(photo.id)) continue;
    seen.add(photo.id);
    photos.push(photo);
    if (photos.length === MAX_PHOTOS) break;
  }
  return photos;
}

const withProtocol = (url) => (url?.startsWith('//') ? `https:${url}` : url);

export function mapXenoCantoSounds(recordings) {
  return [...recordings]
    .filter((recording) => recording.file)
    .sort((a, b) => (QUALITY_ORDER[a.q] ?? 9) - (QUALITY_ORDER[b.q] ?? 9))
    .slice(0, MAX_SOUNDS)
    .map((recording) => ({
      id: `xc-${recording.id}`,
      url: withProtocol(recording.file),
      author: recording.rec ?? null,
      place: [recording.loc, recording.cnt].filter(Boolean).join(', ') || null,
      license: licenseFromUrl(recording.lic),
      pageUrl: withProtocol(recording.url) ?? `https://xeno-canto.org/${recording.id}`,
      source: 'Xeno-canto',
    }));
}

export function mapInaturalistSounds(observations) {
  const sounds = [];
  for (const observation of observations) {
    for (const sound of observation.sounds ?? []) {
      const license = describeLicense(sound.license_code);
      if (!sound.file_url || !license) continue;
      sounds.push({
        id: `inat-${sound.id}`,
        url: sound.file_url,
        author: sound.attribution ?? observation.user?.login ?? null,
        place: observation.place_guess ?? null,
        license,
        pageUrl: observation.uri ?? `https://www.inaturalist.org/observations/${observation.id}`,
        source: 'iNaturalist',
      });
    }
  }
  return sounds.slice(0, MAX_SOUNDS);
}

export const MAX_SOUNDS_PER_SPECIES = MAX_SOUNDS;

// ---------------------------------------------------------------------------
// Videos (Wikimedia Commons)
// ---------------------------------------------------------------------------
const MAX_VIDEOS = 3;
const MAX_VIDEO_HEIGHT = 480; // la app es móvil: no tiene sentido mandar 1080p
const PLAYABLE_VIDEO = /^video\/(mp4|webm)/i;

const isMp4 = (source) => /^video\/mp4/i.test(source.type);

function mapVideoSources(info) {
  const derivatives = (info.derivatives ?? [])
    .filter((item) => item.src && PLAYABLE_VIDEO.test(item.type ?? '') && (item.height ?? 0) <= MAX_VIDEO_HEIGHT)
    .map((item) => ({ url: withProtocol(item.src), type: item.type, height: item.height ?? 0 }));

  // mp4 primero (lo reproduce todo iOS/Android); dentro de cada formato, la mejor calidad permitida
  derivatives.sort((a, b) => Number(isMp4(b)) - Number(isMp4(a)) || b.height - a.height);

  if (derivatives.length === 0 && info.url && PLAYABLE_VIDEO.test(info.mime ?? '')) {
    derivatives.push({ url: withProtocol(info.url), type: info.mime, height: 0 });
  }

  const seen = new Set();
  return derivatives
    .filter((item) => !seen.has(item.url) && seen.add(item.url))
    .slice(0, 3)
    .map(({ url, type }) => ({ url, type }));
}

const cleanVideoTitle = (title) =>
  String(title ?? '')
    .replace(/^(File|Archivo):/i, '')
    .replace(/\.(webm|ogv|ogg|mp4)$/i, '')
    .replace(/_/g, ' ')
    .trim();

export function mapCommonsVideos(pages) {
  return [...pages]
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((page) => {
      const info = page.videoinfo?.[0];
      if (!info) return null;

      const sources = mapVideoSources(info);
      if (sources.length === 0) return null;

      const meta = info.extmetadata ?? {};
      const licenseLabel = stripHtml(meta.LicenseShortName?.value);

      return {
        id: page.pageid,
        title: cleanVideoTitle(page.title),
        sources,
        poster: info.thumburl ?? null,
        author: stripHtml(meta.Artist?.value) || null,
        license: licenseLabel ? { label: licenseLabel, url: meta.LicenseUrl?.value ?? null } : null,
        pageUrl: info.descriptionurl ?? null,
        source: 'Wikimedia Commons',
      };
    })
    .filter(Boolean)
    .slice(0, MAX_VIDEOS);
}

// ---------------------------------------------------------------------------
// Datos de la especie (secciones del artículo de Wikipedia)
// ---------------------------------------------------------------------------
const FACT_MAX_CHARS = 700;
const FACT_MIN_CHARS = 40;

// Cada tema agrupa las secciones de Wikipedia cuyo título contiene alguna de estas palabras (sin tildes)
const FACT_TOPICS = [
  { id: 'description', label: 'Cómo es', keywords: ['descripcion', 'caracteristicas', 'morfologia', 'aspecto', 'anatomia', 'apariencia'] },
  { id: 'habitat', label: 'Dónde vive', keywords: ['habitat', 'distribucion', 'ecologia'] },
  { id: 'diet', label: 'Qué come', keywords: ['alimentacion', 'dieta', 'nutricion'] },
  { id: 'behavior', label: 'Comportamiento', keywords: ['comportamiento', 'conducta', 'habitos', 'vocalizacion', 'biologia'] },
  { id: 'reproduction', label: 'Reproducción', keywords: ['reproduccion', 'ciclo de vida', 'ciclo vital'] },
  { id: 'curiosities', label: 'Curiosidades', keywords: ['curiosidad', 'etimologia', 'relacion con', 'cultura'] },
];

const normalizeTitle = (title) =>
  title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

function splitSections(fullText) {
  const sections = [];
  let current = null;

  for (const line of String(fullText).split('\n')) {
    const heading = line.match(/^(={2,6})\s*(.+?)\s*\1\s*$/);
    if (heading) {
      current = { title: normalizeTitle(heading[2]), lines: [] };
      sections.push(current);
    } else if (current) {
      current.lines.push(line);
    }
  }

  return sections.map(({ title, lines }) => ({
    title,
    text: lines.join('\n').replace(/\n{2,}/g, '\n').trim(),
  }));
}

function shorten(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.\n'));
  return lastStop > max * 0.5 ? cut.slice(0, lastStop + 1) : `${cut.trimEnd()}…`;
}

export function mapFacts(fullText) {
  if (!fullText) return [];

  const sections = splitSections(fullText).filter((section) => section.text);
  const used = new Set();
  const facts = [];

  for (const topic of FACT_TOPICS) {
    const matches = sections.filter(
      (section) => !used.has(section) && topic.keywords.some((keyword) => section.title.includes(keyword))
    );
    matches.forEach((section) => used.add(section));

    const text = matches.map((section) => section.text).join('\n');
    if (text.length >= FACT_MIN_CHARS) {
      facts.push({ id: topic.id, label: topic.label, text: shorten(text, FACT_MAX_CHARS) });
    }
  }
  return facts;
}
