import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { timeAgo } from '../../helpers/forum';
import { distanceKm, formatDistance } from '../../helpers/geo';
import { sightingTitle } from '../../helpers/sightings';
import Button from '../Shared/Button';
import Skeleton from '../Shared/Skeleton/Skeleton';
import SightingPhoto from '../Sightings/SightingPhoto/SightingPhoto';
import styles from './NearbyDiscoveries.module.scss';

const RADIUS_KM = 50;
const MAX_ITEMS = 5;

/**
 * Los últimos avistamientos públicos cerca de ti (en 50 km), de los más nuevos a los más viejos.
 *  zone: { lat, lng, source } o null · sightings: avistamientos públicos recientes · myUid: para no mostrarte los tuyos
 */
export default function NearbyDiscoveries({ zone, resolving, sightings, loading, error, myUid, onRetry }) {
  const navigate = useNavigate();

  const nearby = useMemo(() => {
    if (!zone || !sightings) return [];
    return sightings
      .filter((item) => item.location && item.ownerUid !== myUid)
      .map((item) => ({ item, km: distanceKm(zone, item.location) }))
      .filter(({ km }) => km <= RADIUS_KM)
      .sort((a, b) => String(b.item.observedAt).localeCompare(String(a.item.observedAt)))
      .slice(0, MAX_ITEMS);
  }, [zone, sightings, myUid]);

  const goNew = () => navigate('/app/bitacora/nuevo');

  if (resolving || loading) return <Skeleton height={150} radius={12} />;

  if (error) {
    return (
      <div className={styles.note}>
        <p>{error.code === 'NETWORK' ? 'Sin conexión: no pudimos ver qué hay cerca.' : 'No pudimos cargar los descubrimientos.'}</p>
        <Button variant="ghost" block={false} onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    );
  }

  if (!zone) {
    return (
      <div className={styles.note}>
        <p>Activa tu ubicación o registra un avistamiento para ver qué han descubierto cerca de ti.</p>
        <Button variant="secondary" onClick={goNew}>
          Nuevo avistamiento
        </Button>
      </div>
    );
  }

  if (nearby.length === 0) {
    return (
      <div className={styles.note}>
        <p>Nadie ha publicado nada a menos de {RADIUS_KM} km. ¡Sé la primera persona de tu zona!</p>
        <Button variant="secondary" onClick={goNew}>
          Nuevo avistamiento
        </Button>
      </div>
    );
  }

  return (
    <>
      <p className={styles.zone}>{zone.source === 'gps' ? 'Cerca de tu ubicación actual' : 'Cerca de tu último avistamiento'}</p>
      <ul className={styles.list}>
        {nearby.map(({ item, km }) => (
          <li key={item.id}>
            <button type="button" className={styles.row} onClick={() => navigate(`/app/bitacora/${item.id}`)}>
              <span className={styles.thumb}>
                <SightingPhoto photo={item.photos[0]} kind="thumb" />
              </span>
              <span className={styles.text}>
                <span className={styles.title}>{sightingTitle(item)}</span>
                <span className={styles.meta}>
                  {item.authorName} · {timeAgo(Date.parse(item.observedAt))}
                </span>
                <span className={styles.meta}>
                  {item.locationApproximate ? '≈ ' : ''}
                  {formatDistance(km)}
                  {item.locationApproximate ? ' (ubicación aproximada)' : ''}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
