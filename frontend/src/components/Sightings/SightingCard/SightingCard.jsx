import { IonIcon } from '@ionic/react';
import { chevronForward } from 'ionicons/icons';
import { formatDate, sightingTitle } from '../../../helpers/sightings';
import SightingChips from '../SightingChips/SightingChips';
import SightingPhoto from '../SightingPhoto/SightingPhoto';
import styles from './SightingCard.module.scss';

/** Tarjeta de la lista. showAuthor: en la comunidad muestra quién lo vio; showSync: en lo tuyo muestra el estado de subida. */
export default function SightingCard({ sighting, onSelect, showAuthor = false, showSync = true }) {
  const scientific = sighting.species?.commonName ? sighting.species.scientificName : null;

  return (
    <button type="button" className={styles.card} onClick={() => onSelect(sighting)}>
      <span className={styles.thumb}>
        <SightingPhoto photo={sighting.photos[0]} kind="thumb" />
        {sighting.photos.length > 1 && <span className={styles.count}>{sighting.photos.length}</span>}
      </span>
      <span className={styles.body}>
        <span className={styles.title}>{sightingTitle(sighting)}</span>
        {scientific && <span className={styles.scientific}>{scientific}</span>}
        <span className={styles.meta}>
          {showAuthor && sighting.authorName ? `${sighting.authorName} · ` : ''}
          {formatDate(sighting.observedAt)}
        </span>
        <SightingChips sighting={sighting} showSync={showSync} />
      </span>
      <IonIcon icon={chevronForward} className={styles.arrow} aria-hidden="true" />
    </button>
  );
}
