import { IonIcon } from '@ionic/react';
import { checkmarkCircle, ellipseOutline } from 'ionicons/icons';
import { passwordRules } from '../../helpers/validators';
import styles from './PasswordChecklist.module.scss';

/** Muestra en vivo qué reglas de contraseña ya se cumplen. */
export default function PasswordChecklist({ password }) {
  return (
    <ul className={styles.list} aria-label="Requisitos de la contraseña">
      {passwordRules(password).map((rule) => (
        <li key={rule.id} className={rule.ok ? styles.ok : ''}>
          <IonIcon icon={rule.ok ? checkmarkCircle : ellipseOutline} aria-hidden="true" />
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
}
