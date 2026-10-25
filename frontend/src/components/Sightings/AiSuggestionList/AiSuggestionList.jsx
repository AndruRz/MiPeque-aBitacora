import { displayName } from '../../../helpers/species';
import Button from '../../Shared/Button';
import styles from './AiSuggestionList.module.scss';

const STAGGER_MS = 110;

/** Opciones que propone el compañero (se muestran sobre la pantalla negra, una tras otra). */
export default function AiSuggestionList({ items, onAccept }) {
  return (
    <ul className={styles.list}>
      {items.map((item, index) => (
        <li key={item.speciesId} className={styles.item} style={{ animationDelay: `${index * STAGGER_MS}ms` }}>
          <span className={styles.names}>
            <span className={styles.common}>{displayName(item)}</span>
            {item.commonName && <span className={styles.scientific}>{item.scientificName}</span>}
            <span className={styles.confidence}>{Math.round((item.confidence ?? 0) * 100)}% de confianza</span>
          </span>
          <Button variant="ghost" block={false} onClick={() => onAccept(item)}>
            Usar
          </Button>
        </li>
      ))}
    </ul>
  );
}
