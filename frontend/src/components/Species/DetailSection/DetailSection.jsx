import Button from '../../Shared/Button';
import Skeleton from '../../Shared/Skeleton/Skeleton';
import styles from './DetailSection.module.scss';

export default function DetailSection({
  title,
  loading = false,
  error = null,
  empty = false,
  emptyText = 'No hay información disponible.',
  skeletonHeight = 120,
  onRetry,
  children,
}) {
  let content = children;

  if (loading) {
    content = <Skeleton height={skeletonHeight} radius={12} />;
  } else if (error) {
    content = (
      <div className={styles.failed}>
        <p className={styles.muted}>
          {error.code === 'NETWORK' ? 'Sin conexión.' : 'No pudimos cargar esta parte.'}
        </p>
        {onRetry && (
          <Button variant="ghost" block={false} onClick={onRetry}>
            Reintentar
          </Button>
        )}
      </div>
    );
  } else if (empty) {
    content = <p className={styles.muted}>{emptyText}</p>;
  }

  return (
    <section className={styles.section} aria-busy={loading || undefined}>
      <h2 className={styles.title}>{title}</h2>
      {content}
    </section>
  );
}
