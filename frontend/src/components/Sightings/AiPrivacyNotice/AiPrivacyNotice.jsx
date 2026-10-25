import { AI_PRIVACY_TEXT } from '../../../helpers/aiMessages';
import Button from '../../Shared/Button';
import styles from './AiPrivacyNotice.module.scss';

export default function AiPrivacyNotice({ onAccept, onCancel }) {
  return (
    <div className={styles.box} role="note">
      <p className={styles.text}>{AI_PRIVACY_TEXT}</p>
      <Button onClick={onAccept}>Entendido, sugerir especie</Button>
      <Button variant="ghost" onClick={onCancel}>
        Ahora no
      </Button>
    </div>
  );
}
