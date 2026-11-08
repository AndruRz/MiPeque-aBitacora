import { IonIcon, useIonViewWillEnter } from '@ionic/react';
import { trashOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import EmptyState from '../../components/Shared/EmptyState/EmptyState';
import Screen from '../../components/Shared/Screen';
import { useNotifications } from '../../hooks/useNotifications';
import styles from './Notifications.module.scss';

const ICONS = { comment: '💬', announcement: '📣', test: '🔔' };

// Ionic deja la pantalla montada: se recarga cada vez que se entra (el hook debe ir dentro de <Screen>)
function OnEnter({ onEnter }) {
  useIonViewWillEnter(onEnter);
  return null;
}

function timeAgo(iso) {
  if (!iso) return '';
  const minutes = Math.floor(Math.max(0, Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `Hace ${days} d`;
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}

/** Bandeja de notificaciones: toca una para abrirla (y marcarla como leída). */
export default function Notifications() {
  const navigate = useNavigate();
  const { items, unread, loading, loaded, error, hasMore, reload, loadMore, markRead, markAllRead, remove } =
    useNotifications();

  const open = (item) => {
    if (!item.read) markRead([item.id]).catch(() => {});
    const route = item.data?.route;
    if (typeof route === 'string' && route.startsWith('/app/')) navigate(route);
  };

  return (
    <Screen tabbed>
      <OnEnter onEnter={reload} />
      <div className={styles.top}>
        <BackButton fallback="/app/home" />
      </div>

      <header className={styles.header}>
        <h1 className={styles.title}>Notificaciones</h1>
        {unread > 0 && (
          <Button variant="ghost" block={false} onClick={() => markAllRead().catch(() => {})}>
            Marcar todas como leídas
          </Button>
        )}
      </header>

      {error && <Banner>{error}</Banner>}

      {loaded && items.length === 0 && !error ? (
        <EmptyState
          title="Todo tranquilo por aquí"
          text="Cuando alguien comente tus avistamientos o haya novedades, las verás en este lugar."
        />
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={`${styles.item} ${item.read ? '' : styles.unread}`}>
              <button type="button" className={styles.main} onClick={() => open(item)}>
                <span className={styles.icon} aria-hidden="true">
                  {ICONS[item.type] ?? '🔔'}
                </span>
                <span className={styles.texts}>
                  <span className={styles.itemTitle}>{item.title}</span>
                  <span className={styles.body}>{item.body}</span>
                  <span className={styles.time}>{timeAgo(item.createdAt)}</span>
                </span>
                {!item.read && <span className={styles.dot} aria-label="Sin leer" />}
              </button>
              <button type="button" className={styles.delete} onClick={() => remove(item.id)} aria-label="Borrar notificación">
                <IonIcon icon={trashOutline} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <Button variant="secondary" loading={loading} onClick={loadMore}>
          Ver más
        </Button>
      )}

      <div className={styles.footer}>
        <Button variant="ghost" onClick={() => navigate('/app/perfil/ajustes/notificaciones')}>
          Configurar notificaciones
        </Button>
      </div>
    </Screen>
  );
}
