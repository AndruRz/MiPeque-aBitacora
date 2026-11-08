import { useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Shared/Button';
import Screen from '../../components/Shared/Screen';
import SightingPhoto from '../../components/Sightings/SightingPhoto/SightingPhoto';
import { PIN_COMMUNITY, PIN_MINE } from '../../components/Sightings/pins';
import MapResizer from '../../components/Species/MapResizer/MapResizer';
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  formatDate,
  MAP_ATTRIBUTION,
  MAP_TILES_URL,
  sightingTitle,
} from '../../helpers/sightings';
import { distanceKm } from '../../helpers/geo';
import { useAuth } from '../../hooks/useAuth';
import { useMySightings } from '../../hooks/useMySightings';
import { useResource } from '../../hooks/useResource';
import { useZone } from '../../hooks/useZone';
import { fetchPublicNear } from '../../services/sightingService';
import styles from './MapPage.module.scss';

const COMMUNITY_POINTS = 100;
const COMMUNITY_KM = 100;
const ZONE_ZOOM = 13;

const loadCommunity = (zoneKey) => fetchPublicNear(zoneKey, { limit: COMMUNITY_POINTS, radiusKm: COMMUNITY_KM });

/** Muestra primero la zona de la persona y los pines que tiene cerca. Si mueve el mapa, deja de ajustarlo. */
function FitToPoints({ points, zone }) {
  const map = useMap();
  const touched = useRef(false);

  useEffect(() => {
    const container = map.getContainer();
    const markTouched = () => {
      touched.current = true;
    };
    container.addEventListener('pointerdown', markTouched, { once: true });
    return () => container.removeEventListener('pointerdown', markTouched);
  }, [map]);

  useEffect(() => {
    if (touched.current) return;

    if (zone) {
      const near = points.filter((point) => distanceKm(zone, point) <= COMMUNITY_KM);
      if (near.length === 0) {
        map.setView([zone.lat, zone.lng], ZONE_ZOOM);
        return;
      }
      map.fitBounds([[zone.lat, zone.lng], ...near.map((point) => [point.lat, point.lng])], { padding: [40, 40], maxZoom: 15 });
      return;
    }

    if (points.length === 0) return;
    map.fitBounds(points.map((point) => [point.lat, point.lng]), { padding: [40, 40], maxZoom: 15 });
  }, [map, points, zone]);

  return null;
}

function SightingPin({ sighting, icon, onOpen }) {
  return (
    <Marker position={[sighting.location.lat, sighting.location.lng]} icon={icon}>
      <Popup>
        <div className={styles.popup}>
          <span className={styles.popupPhoto}>
            <SightingPhoto photo={sighting.photos[0]} kind="thumb" />
          </span>
          <strong className={styles.popupTitle}>{sightingTitle(sighting)}</strong>
          <span className={styles.popupMeta}>{formatDate(sighting.observedAt)}</span>
          {sighting.locationApproximate && <span className={styles.popupMeta}>Ubicación aproximada</span>}
          <button type="button" className={styles.popupButton} onClick={() => onOpen(sighting)}>
            Ver avistamiento
          </button>
        </div>
      </Popup>
    </Marker>
  );
}

export default function MapPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const mine = useMySightings(user.uid);
  const { zone, key: zoneKey } = useZone();
  const community = useResource(loadCommunity, zoneKey);
  const [showMine, setShowMine] = useState(true);
  const [showCommunity, setShowCommunity] = useState(true);

  const mineWithPlace = useMemo(() => mine.items.filter((item) => item.location), [mine.items]);
  // los tuyos públicos ya salen como "míos": no se repiten entre la comunidad
  const communityWithPlace = useMemo(
    () => (community.data ?? []).filter((item) => item.location && item.ownerUid !== user.uid),
    [community.data, user.uid]
  );

  const visibleMine = useMemo(() => (showMine ? mineWithPlace : []), [showMine, mineWithPlace]);
  const visibleCommunity = useMemo(() => (showCommunity ? communityWithPlace : []), [showCommunity, communityWithPlace]);
  const points = useMemo(
    () => [...visibleMine, ...visibleCommunity].map((item) => item.location),
    [visibleMine, visibleCommunity]
  );
  const open = (sighting) => navigate(`/app/bitacora/${sighting.id}`);

  return (
    <Screen tabbed>
      <div className={styles.page}>
        <h1 className={styles.title}>Mapa</h1>

        <div className={styles.filters} role="group" aria-label="Qué mostrar en el mapa">
          <button
            type="button"
            aria-pressed={showMine}
            className={`${styles.chip} ${showMine ? styles.active : ''}`}
            onClick={() => setShowMine((value) => !value)}
          >
            <span className={`${styles.dot} ${styles.mine}`} aria-hidden="true" />
            Mis avistamientos ({mineWithPlace.length})
          </button>
          <button
            type="button"
            aria-pressed={showCommunity}
            className={`${styles.chip} ${showCommunity ? styles.active : ''}`}
            onClick={() => setShowCommunity((value) => !value)}
          >
            <span className={`${styles.dot} ${styles.community}`} aria-hidden="true" />
            Comunidad ({communityWithPlace.length})
          </button>
        </div>

        <MapContainer center={zone ? [zone.lat, zone.lng] : DEFAULT_MAP_CENTER} zoom={zone ? ZONE_ZOOM : DEFAULT_MAP_ZOOM} minZoom={2} scrollWheelZoom={false} className={styles.map}>
          <TileLayer url={MAP_TILES_URL} attribution={MAP_ATTRIBUTION} maxZoom={19} />
          {visibleCommunity.map((sighting) => (
            <SightingPin key={sighting.id} sighting={sighting} icon={PIN_COMMUNITY} onOpen={open} />
          ))}
          {visibleMine.map((sighting) => (
            <SightingPin key={sighting.id} sighting={sighting} icon={PIN_MINE} onOpen={open} />
          ))}
          <FitToPoints points={points} zone={zone} />
          <MapResizer />
        </MapContainer>

        {community.error && (
          <div className={styles.failed}>
            <p className={styles.note}>
              {community.error.code === 'NETWORK' ? 'Sin conexión: solo ves tus avistamientos.' : 'No pudimos cargar la comunidad.'}
            </p>
            <Button variant="ghost" block={false} onClick={community.retry}>
              Reintentar
            </Button>
          </div>
        )}

        {!mine.loading && !community.loading && mineWithPlace.length + communityWithPlace.length === 0 && !community.error && (
          <p className={styles.note}>Aún no hay avistamientos con ubicación. Registra uno y aparecerá aquí.</p>
        )}

        <Button variant="secondary" onClick={() => navigate('/app/bitacora/nuevo')}>
          Nuevo avistamiento
        </Button>
      </div>
    </Screen>
  );
}
