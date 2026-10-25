import { useNavigate } from 'react-router-dom';
import { getCompanion } from '../../helpers/companions';
import Button from '../Shared/Button';
import Skeleton from '../Shared/Skeleton/Skeleton';
import CompanionFace from './CompanionFace';
import styles from './MissionCard.module.scss';

/** La misión de hoy de tu compañero. Se marca sola cuando la cumples. */
export default function MissionCard({ progress, companionId }) {
  const navigate = useNavigate();
  const companion = getCompanion(companionId);
  if (progress.loading) return <Skeleton height={120} radius={12} />;

  const { mission } = progress;

  return (
    <section className={`${styles.card} ${mission.done ? styles.done : ''}`} aria-label="Misión de hoy">
      <div className={styles.top}>
        <CompanionFace companionId={companionId} pose={mission.done ? 'celebra' : 'accion'} size={56} />
        <div className={styles.text}>
          <p className={styles.label}>Misión de hoy{companion ? ` · ${companion.name}` : ''}</p>
          <h3 className={styles.title}>{mission.title}</h3>
          <p className={styles.hint}>{mission.done ? '¡Cumplida! Vuelve mañana por otra.' : mission.hint}</p>
        </div>
      </div>
      {!mission.done && (
        <Button variant="secondary" onClick={() => navigate(mission.cta.path)}>
          {mission.cta.label}
        </Button>
      )}
    </section>
  );
}
