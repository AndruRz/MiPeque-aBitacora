import { IonIcon } from '@ionic/react';
import { notificationsOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import styles from './NotificationBell.module.scss';

/** Campanita con el número de notificaciones sin leer. Abre la bandeja. */
export default function NotificationBell() {
  const navigate = useNavigate();
  const { unread } = useNotifications();

  return (
    <button
      type="button"
      className={styles.bell}
      onClick={() => navigate('/app/notificaciones')}
      aria-label={unread > 0 ? `Notificaciones, ${unread} sin leer` : 'Notificaciones'}
    >
      <IonIcon icon={notificationsOutline} aria-hidden="true" />
      {unread > 0 && <span className={styles.badge}>{unread > 9 ? '9+' : unread}</span>}
    </button>
  );
}
