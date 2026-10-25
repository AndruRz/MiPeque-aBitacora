import { displayName, groupIcon } from '../../../helpers/species';
import ConservationBadge from '../ConservationBadge/ConservationBadge';
import styles from './SpeciesHeader.module.scss';

export default function SpeciesHeader({ species }) {
  const hasCommonName = Boolean(species.commonName);

  return (
    <header className={styles.header}>
      <div className={styles.photo}>
        {species.photo ? (
          <img src={species.photo.medium} alt={displayName(species)} />
        ) : (
          <span className={styles.placeholder} aria-hidden="true">
            {groupIcon(species.group)}
          </span>
        )}
      </div>
      <h1 className={styles.name}>{displayName(species)}</h1>
      {hasCommonName && <p className={styles.scientific}>{species.scientificName}</p>}
      <ConservationBadge conservation={species.conservation} />
    </header>
  );
}
