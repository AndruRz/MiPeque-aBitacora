import { IonIcon } from '@ionic/react';
import { SYNC, SYNC_LABELS, VISIBILITY, visibilityOption } from '../../../helpers/sightings';
import styles from './SightingChips.module.scss';

/** Etiquetas de un avistamiento: quién lo ve y (si es tuyo) si ya se subió. */
export default function SightingChips({ sighting, showSync = true }) {
  const visibility = visibilityOption(sighting.visibility);
  const sync = showSync && sighting.visibility !== VISIBILITY.DEVICE ? SYNC_LABELS[sighting.syncStatus] : null;

  return (
    <span className={styles.row}>
      <span className={styles.chip}>
        <IonIcon icon={visibility.icon} aria-hidden="true" />
        {visibility.label}
      </span>
      {sync && sighting.syncStatus !== SYNC.LOCAL && (
        <span className={`${styles.chip} ${styles[sync.tone]}`}>
          <IonIcon icon={sync.icon} aria-hidden="true" />
          {sync.label}
        </span>
      )}
    </span>
  );
}
