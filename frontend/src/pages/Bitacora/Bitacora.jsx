import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import EmptyState from '../../components/Shared/EmptyState/EmptyState';
import Screen from '../../components/Shared/Screen';
import Skeleton from '../../components/Shared/Skeleton/Skeleton';
import SightingCard from '../../components/Sightings/SightingCard/SightingCard';
import { useAuth } from '../../hooks/useAuth';
import { useCommunitySightings } from '../../hooks/useCommunitySightings';
import { useMySightings } from '../../hooks/useMySightings';
import styles from './Bitacora.module.scss';

const TABS = [
  { id: 'mine', label: 'Mis avistamientos' },
  { id: 'community', label: 'Comunidad' },
];
const SKELETON_ROWS = 4;

const openSighting = (navigate) => (sighting) => navigate(`/app/bitacora/${sighting.id}`);

function Loading() {
  return (
    <ul className={styles.list} aria-busy="true" aria-label="Cargando avistamientos">
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <li key={index}>
          <Skeleton height={106} radius={12} />
        </li>
      ))}
    </ul>
  );
}

function MineTab() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const mine = useMySightings(user.uid);
  const goNew = () => navigate('/app/bitacora/nuevo');

  if (mine.loading) return <Loading />;

  if (mine.error) {
    return (
      <EmptyState pose="triste" title="No pudimos abrir tu bitácora" text={mine.error.message} />
    );
  }

  if (mine.items.length === 0) {
    return (
      <EmptyState
        pose="foto"
        title="Aún no tienes avistamientos"
        text="Toma una foto de lo que veas y guárdala con su ubicación. Funciona sin internet."
        actionLabel="Registrar el primero"
        onAction={goNew}
      />
    );
  }

  return (
    <>
      <Button onClick={goNew}>Nuevo avistamiento</Button>

      {mine.pending > 0 && (
        <div className={styles.sync} role="status">
          <span>
            {mine.pending === 1 ? '1 avistamiento sin subir' : `${mine.pending} avistamientos sin subir`}
          </span>
          <Button variant="ghost" block={false} loading={mine.syncing} onClick={mine.sync}>
            Subir ahora
          </Button>
        </div>
      )}

      <ul className={styles.list} aria-label="Mis avistamientos">
        {mine.items.map((sighting) => (
          <li key={sighting.id}>
            <SightingCard sighting={sighting} onSelect={openSighting(navigate)} />
          </li>
        ))}
      </ul>
    </>
  );
}

function CommunityTab() {
  const navigate = useNavigate();
  const community = useCommunitySightings();

  if (community.loading) return <Loading />;

  if (community.error && community.items.length === 0) {
    const offline = community.error.code === 'NETWORK';
    return (
      <EmptyState
        pose="triste"
        title={offline ? 'Sin conexión' : 'No pudimos cargar la comunidad'}
        text={offline ? 'La comunidad necesita internet. Tu bitácora sigue disponible.' : community.error.message}
        actionLabel="Reintentar"
        onAction={community.retry}
      />
    );
  }

  if (community.items.length === 0) {
    return (
      <EmptyState
        pose="observa"
        title="Todavía no hay avistamientos públicos"
        text="Cuando alguien comparta uno, aparecerá aquí."
      />
    );
  }

  return (
    <>
      <ul className={styles.list} aria-label="Avistamientos de la comunidad">
        {community.items.map((sighting) => (
          <li key={sighting.id}>
            <SightingCard sighting={sighting} onSelect={openSighting(navigate)} showAuthor showSync={false} />
          </li>
        ))}
      </ul>
      {community.notice && <Banner>{community.notice}</Banner>}
      {community.hasMore && (
        <Button variant="secondary" loading={community.loadingMore} onClick={community.loadMore}>
          Ver más
        </Button>
      )}
    </>
  );
}

export default function Bitacora() {
  const [tab, setTab] = useState('mine');

  return (
    <Screen tabbed>
      <div className={styles.page}>
        <h1 className={styles.title}>Bitácora</h1>

        <div className={styles.tabs} role="tablist" aria-label="Secciones de la bitácora">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`${styles.tab} ${tab === item.id ? styles.active : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'mine' ? <MineTab /> : <CommunityTab />}
      </div>
    </Screen>
  );
}
