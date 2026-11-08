import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useZone } from '../../../hooks/useZone';
import MapResizer from '../MapResizer/MapResizer';
import styles from './RangeMap.module.scss';

// CARTO ahora exige API key (por eso salía "API KEY REQUIRED"). Base de OpenStreetMap: sin llave.
// Si algún día quieres otro proveedor (MapTiler, Stadia...), pon su URL en VITE_MAP_TILES_URL del .env.
const BASE_URL = import.meta.env.VITE_MAP_TILES_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const BASE_ATTRIBUTION = '&copy; OpenStreetMap contributors &middot; Datos: iNaturalist';
const CENTER = [4.5, -74.1];
const RANGE_COLOR = '%2358cc02';
const POINTS_COLOR = '%231cb0f6';

export default function RangeMap({ map }) {
  const { zone } = useZone();
  const center = zone ? [zone.lat, zone.lng] : CENTER;

  return (
    <figure className={styles.figure}>
      <MapContainer
        center={center}
        zoom={4}
        minZoom={2}
        scrollWheelZoom={false}
        className={styles.map}
        attributionControl
      >
        <TileLayer url={BASE_URL} attribution={BASE_ATTRIBUTION} maxZoom={19} />
        <TileLayer url={`${map.rangeTileUrl}?color=${RANGE_COLOR}`} opacity={0.65} />
        <TileLayer url={`${map.observationsTileUrl}&color=${POINTS_COLOR}`} />
        <MapResizer />
      </MapContainer>
      <figcaption className={styles.legend}>
        <span className={styles.item}>
          <span className={`${styles.dot} ${styles.range}`} aria-hidden="true" />
          Zona donde vive
        </span>
        <span className={styles.item}>
          <span className={`${styles.dot} ${styles.points}`} aria-hidden="true" />
          Avistamientos
        </span>
      </figcaption>
    </figure>
  );
}
