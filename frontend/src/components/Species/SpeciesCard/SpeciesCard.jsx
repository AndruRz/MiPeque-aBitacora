import { IonIcon } from '@ionic/react';
import { chevronForward } from 'ionicons/icons';
import { displayName, groupIcon } from '../../../helpers/species';
import styles from './SpeciesCard.module.scss';

export default function SpeciesCard({ species, onSelect }) {
  const hasCommonName = Boolean(species.commonName);

  return (
    <button type="button" className={styles.card} onClick={() => onSelect(species)}>
      <span className={styles.thumb}>
        {species.photo ? (
          <img src={species.photo.thumb} alt="" width="64" height="64" loading="lazy" />
        ) : (
          <span className={styles.placeholder} aria-hidden="true">
            {groupIcon(species.group)}
          </span>
        )}
      </span>
      <span className={styles.names}>
        <span className={styles.common}>{displayName(species)}</span>
        {hasCommonName && <span className={styles.scientific}>{species.scientificName}</span>}
      </span>
      <IonIcon icon={chevronForward} className={styles.arrow} aria-hidden="true" />
    </button>
  );
}
