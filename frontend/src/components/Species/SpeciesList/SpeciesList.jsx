import Button from '../../Shared/Button';
import EmptyState from '../../Shared/EmptyState/EmptyState';
import Skeleton from '../../Shared/Skeleton/Skeleton';
import SpeciesCard from '../SpeciesCard/SpeciesCard';
import styles from './SpeciesList.module.scss';

const SKELETON_ROWS = 6;

export default function SpeciesList({
  items,
  loading,
  loadingMore,
  error,
  hasMore,
  searching,
  onSelect,
  onLoadMore,
  onRetry,
}) {
  if (loading) {
    return (
      <ul className={styles.list} aria-busy="true" aria-label="Cargando especies">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <li key={index}>
            <Skeleton height={86} radius={12} />
          </li>
        ))}
      </ul>
    );
  }

  if (error && items.length === 0) {
    const offline = error.code === 'NETWORK';
    return (
      <EmptyState
        pose="triste"
        title={offline ? 'Sin conexión' : 'No pudimos cargar las especies'}
        text={offline ? 'Revisa tu internet e inténtalo de nuevo.' : error.message}
        actionLabel="Reintentar"
        onAction={onRetry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        pose="observa"
        title="No encontramos resultados"
        text={searching ? 'Prueba con otro nombre, común o científico.' : 'Todavía no hay especies en este grupo.'}
      />
    );
  }

  return (
    <>
      <ul className={styles.list}>
        {items.map((species) => (
          <li key={species.id}>
            <SpeciesCard species={species} onSelect={onSelect} />
          </li>
        ))}
      </ul>
      {error && <p className={styles.notice}>{error.message}</p>}
      {hasMore && (
        <div className={styles.more}>
          <Button variant="secondary" loading={loadingMore} onClick={onLoadMore}>
            Ver más
          </Button>
        </div>
      )}
    </>
  );
}
