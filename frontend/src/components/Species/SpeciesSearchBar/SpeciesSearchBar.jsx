import { IonIcon } from '@ionic/react';
import { closeCircle, searchOutline } from 'ionicons/icons';
import styles from './SpeciesSearchBar.module.scss';

export default function SpeciesSearchBar({ value, onChange }) {
  return (
    <div className={styles.bar}>
      <IonIcon icon={searchOutline} className={styles.icon} aria-hidden="true" />
      <input
        type="search"
        className={styles.input}
        value={value}
        placeholder="Busca un puma, una ceiba…"
        aria-label="Buscar especie"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={60}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" className={styles.clear} aria-label="Borrar búsqueda" onClick={() => onChange('')}>
          <IonIcon icon={closeCircle} />
        </button>
      )}
    </div>
  );
}
