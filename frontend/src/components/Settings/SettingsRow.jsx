import { IonIcon } from '@ionic/react';
import { chevronForward } from 'ionicons/icons';
import styles from './SettingsRow.module.scss';

/** Fila de menú de Configuración: icono, título, una línea de ayuda y flecha. */
export default function SettingsRow({ icon, label, hint, onClick }) {
  return (
    <button type="button" className={styles.row} onClick={onClick}>
      <span className={styles.icon}>
        <IonIcon icon={icon} aria-hidden="true" />
      </span>
      <span className={styles.labels}>
        <span className={styles.label}>{label}</span>
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
      <IonIcon icon={chevronForward} className={styles.chevron} aria-hidden="true" />
    </button>
  );
}
