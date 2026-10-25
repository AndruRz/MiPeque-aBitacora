import { useState } from 'react';
import { displayName, SEARCH_DEBOUNCE_MS, SEARCH_MIN_LENGTH } from '../../../helpers/species';
import { toSightingSpecies } from '../../../helpers/sightings';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useResource } from '../../../hooks/useResource';
import { searchSpecies } from '../../../services/speciesService';
import Button from '../../Shared/Button';
import Skeleton from '../../Shared/Skeleton/Skeleton';
import SpeciesCard from '../../Species/SpeciesCard/SpeciesCard';
import SpeciesSearchBar from '../../Species/SpeciesSearchBar/SpeciesSearchBar';
import styles from './SpeciesPicker.module.scss';

const MAX_RESULTS = 6;

// Función estable (useResource la usa como dependencia). Sin texto no consulta nada.
const lookup = (text) => (text ? searchSpecies(text).then((data) => data.items.slice(0, MAX_RESULTS)) : Promise.resolve([]));

/**
 * Elegir la especie con el buscador del catálogo (iNaturalist), o dejarla "sin identificar".
 *  value: { id, scientificName, commonName, group, photoUrl } o null · onChange(especie | null)
 */
export default function SpeciesPicker({ value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS);
  const term = debounced.length >= SEARCH_MIN_LENGTH ? debounced.toLowerCase() : '';
  const results = useResource(lookup, term);

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const choose = (summary) => {
    onChange(toSightingSpecies(summary));
    close();
  };

  if (!open) {
    return value ? (
      <div className={styles.selected}>
        <span className={styles.thumb}>
          {value.photoUrl ? <img src={value.photoUrl} alt="" width="56" height="56" /> : <span aria-hidden="true">🌎</span>}
        </span>
        <span className={styles.names}>
          <span className={styles.common}>{displayName(value)}</span>
          {value.commonName && <span className={styles.scientific}>{value.scientificName}</span>}
        </span>
        <span className={styles.actions}>
          <Button variant="ghost" block={false} disabled={disabled} onClick={() => setOpen(true)}>
            Cambiar
          </Button>
          <Button variant="ghost" block={false} disabled={disabled} onClick={() => onChange(null)}>
            Quitar
          </Button>
        </span>
      </div>
    ) : (
      <div className={styles.empty}>
        <p className={styles.note}>Sin identificar. Puedes buscarla ahora o hacerlo después.</p>
        <Button variant="secondary" disabled={disabled} onClick={() => setOpen(true)}>
          Buscar especie
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <SpeciesSearchBar value={query} onChange={setQuery} />

      {!term && <p className={styles.note}>Escribe al menos {SEARCH_MIN_LENGTH} letras: nombre común o científico.</p>}

      {term && results.loading && (
        <div className={styles.list} aria-busy="true" aria-label="Buscando especies">
          <Skeleton height={86} radius={12} />
          <Skeleton height={86} radius={12} />
        </div>
      )}

      {term && results.error && (
        <div className={styles.failed}>
          <p className={styles.note}>
            {results.error.code === 'NETWORK' ? 'Sin conexión. Puedes dejarla sin identificar y elegirla luego.' : 'No pudimos buscar.'}
          </p>
          <Button variant="ghost" block={false} onClick={results.retry}>
            Reintentar
          </Button>
        </div>
      )}

      {term && !results.loading && !results.error && results.data.length === 0 && (
        <p className={styles.note}>No encontramos esa especie. Puedes dejarla sin identificar.</p>
      )}

      {term && !results.loading && !results.error && results.data.length > 0 && (
        <ul className={styles.list}>
          {results.data.map((species) => (
            <li key={species.id}>
              <SpeciesCard species={species} onSelect={choose} />
            </li>
          ))}
        </ul>
      )}

      <Button variant="ghost" onClick={close}>
        Cancelar
      </Button>
    </div>
  );
}
