import { getCompanion } from '../../helpers/companions';
import { BADGES } from '../../helpers/progress';
import ProgressBar from '../Shared/ProgressBar';
import Skeleton from '../Shared/Skeleton/Skeleton';
import CompanionFace from './CompanionFace';
import styles from './ProgressCard.module.scss';

/**
 * Tu progreso con la cara de tu compañero: nivel, racha y (si no es compacto) todas las insignias.
 *  progress: lo que devuelve useProgress · compact: versión corta para el Inicio
 */
export default function ProgressCard({ progress, companionId, compact = false }) {
  const companion = getCompanion(companionId);
  if (progress.loading) return <Skeleton height={compact ? 110 : 220} radius={12} />;

  const { level, stats, badges } = progress;
  const earned = new Set(badges.map((badge) => badge.id));

  return (
    <section className={styles.card} aria-label="Tu progreso">
      <div className={styles.top}>
        <CompanionFace companionId={companionId} pose={stats.streak > 0 ? 'celebra' : 'base'} size={compact ? 64 : 80} />
        <div className={styles.level}>
          <p className={styles.label}>{companion ? `Con ${companion.name}` : 'Tu nivel'}</p>
          <h3 className={styles.title}>
            Nivel {level.level} · {level.title}
          </h3>
          <ProgressBar value={level.into} max={level.needed} label="Progreso hacia el siguiente nivel" />
          <p className={styles.small}>
            {level.into}/{level.needed} puntos para el nivel {level.level + 1}
          </p>
        </div>
      </div>

      <ul className={styles.stats}>
        <li>🔥 {stats.streak === 1 ? '1 día' : `${stats.streak} días`} de racha</li>
        <li>📸 {stats.sightings}</li>
        <li>🌿 {stats.species} {stats.species === 1 ? 'especie' : 'especies'}</li>
      </ul>

      {!compact && (
        <>
          <h3 className={styles.sub}>Insignias ({badges.length}/{BADGES.length})</h3>
          <ul className={styles.badges}>
            {BADGES.map((badge) => (
              <li key={badge.id} className={`${styles.badge} ${earned.has(badge.id) ? '' : styles.locked}`}>
                <span className={styles.icon} aria-hidden="true">
                  {earned.has(badge.id) ? badge.icon : '🔒'}
                </span>
                <span className={styles.badgeText}>
                  <strong>{badge.title}</strong>
                  <span>{badge.description}</span>
                </span>
                <span className={styles.srOnly}>{earned.has(badge.id) ? 'Conseguida' : 'Por conseguir'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
