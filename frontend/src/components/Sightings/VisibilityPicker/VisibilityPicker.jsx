import { IonIcon } from '@ionic/react';
import { checkmarkCircle } from 'ionicons/icons';
import { VISIBILITY_OPTIONS } from '../../../helpers/sightings';
import styles from './VisibilityPicker.module.scss';

/** Los tres niveles de privacidad como opciones excluyentes. */
export default function VisibilityPicker({ value, onChange, disabled = false, label = 'Quién puede verlo' }) {
  return (
    <div className={styles.group} role="radiogroup" aria-label={label}>
      {VISIBILITY_OPTIONS.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            className={`${styles.option} ${selected ? styles.selected : ''}`}
            onClick={() => onChange(option.id)}
          >
            <IonIcon icon={option.icon} className={styles.icon} aria-hidden="true" />
            <span className={styles.text}>
              <span className={styles.label}>{option.label}</span>
              <span className={styles.hint}>{option.hint}</span>
            </span>
            {selected && <IonIcon icon={checkmarkCircle} className={styles.check} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
