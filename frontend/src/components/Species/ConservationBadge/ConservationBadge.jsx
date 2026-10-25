import { CONSERVATION_TONES } from '../../../helpers/species';
import styles from './ConservationBadge.module.scss';

export default function ConservationBadge({ conservation }) {
  if (!conservation) return null;
  const tone = CONSERVATION_TONES[conservation.code] ?? 'neutral';

  return (
    <p className={`${styles.badge} ${styles[tone]}`}>
      <span className={styles.code}>{conservation.code}</span>
      {conservation.label}
    </p>
  );
}
