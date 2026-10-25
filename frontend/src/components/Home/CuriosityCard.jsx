import { useNavigate } from 'react-router-dom';
import { CURIOSITY_KINDS } from '../../helpers/curiosities';
import { displayName } from '../../helpers/species';
import { useCuriosity } from '../../hooks/useCuriosity';
import Button from '../Shared/Button';
import Skeleton from '../Shared/Skeleton/Skeleton';
import styles from './CuriosityCard.module.scss';

/** Una curiosidad de la naturaleza al azar. "Otra curiosidad" cambia a una distinta. */
export default function CuriosityCard() {
  const navigate = useNavigate();
  const { entry, species, loading, error, another } = useCuriosity();
  const kind = CURIOSITY_KINDS[entry.kind] ?? CURIOSITY_KINDS.animal;
  const title = species ? displayName(species) : entry.name;
  const photo = species?.photo?.medium ?? species?.photo?.thumb ?? null;

  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        {loading ? (
          <Skeleton height="100%" radius={0} />
        ) : photo ? (
          <img src={photo} alt={title} loading="lazy" />
        ) : (
          <span className={styles.placeholder} aria-hidden="true">
            {kind.icon}
          </span>
        )}
      </div>

      <div className={styles.body}>
        <p className={styles.kind}>
          {kind.icon} {kind.label}
        </p>
        <h3 className={styles.title}>{title}</h3>
        {species?.commonName && <p className={styles.scientific}>{species.scientificName}</p>}
        <p className={styles.hook}>{entry.hook}</p>
        {error && <p className={styles.note}>Sin conexión: no pudimos traer la foto.</p>}

        <div className={styles.actions}>
          {species && (
            <Button variant="secondary" onClick={() => navigate(`/app/especies/${species.id}`)}>
              Leer más
            </Button>
          )}
          <Button variant="ghost" onClick={another}>
            Otra curiosidad
          </Button>
        </div>
      </div>
    </article>
  );
}
