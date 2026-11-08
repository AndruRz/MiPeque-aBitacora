import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, MAP_ATTRIBUTION, MAP_TILES_URL } from '../../../helpers/sightings';
import { useZone } from '../../../hooks/useZone';
import MapResizer from '../../Species/MapResizer/MapResizer';
import { PIN_MINE } from '../pins';
import styles from './LocationPicker.module.scss';

const APPROXIMATE_RADIUS_M = 11000;
const MAX_ACCURACY_CIRCLE_M = 2000;

function ClickToPlace({ onChange }) {
  useMapEvents({
    click(event) {
      onChange({ lat: event.latlng.lat, lng: event.latlng.lng, accuracy: null, source: 'manual' });
    },
  });
  return null;
}

/** Cuando `token` sube (llegó un nuevo GPS), acerca el mapa a ese punto. */
function FocusOn({ lat, lng, token }) {
  const map = useMap();
  const done = useRef(0);

  useEffect(() => {
    if (token > done.current && lat !== undefined) {
      done.current = token;
      map.setView([lat, lng], Math.max(map.getZoom(), 16));
    }
  }, [map, token, lat, lng]);

  return null;
}

/**
 * Mapa pequeño con un pin.
 *  Editable: toca el mapa o arrastra el pin para elegir el punto.
 *  readOnly: solo muestra; con `approximate` dibuja un círculo en lugar de un punto exacto.
 *  value: { lat, lng, accuracy } o null · onChange(nuevaUbicacion) · focusToken: sube para recentrar
 */
export default function LocationPicker({ value, onChange, readOnly = false, approximate = false, focusToken = 0, height = 240 }) {
  const { zone } = useZone();
  const fallback = zone ? [zone.lat, zone.lng] : DEFAULT_MAP_CENTER;
  const center = value ? [value.lat, value.lng] : fallback;
  const zoom = value ? (approximate ? 9 : 16) : zone ? 12 : DEFAULT_MAP_ZOOM;
  const showAccuracy = !readOnly && value?.source === 'gps' && value.accuracy > 5 && value.accuracy < MAX_ACCURACY_CIRCLE_M;

  return (
    <div className={styles.wrap}>
      <MapContainer center={center} zoom={zoom} minZoom={2} scrollWheelZoom={false} className={styles.map} style={{ height }} attributionControl>
        <TileLayer url={MAP_TILES_URL} attribution={MAP_ATTRIBUTION} maxZoom={19} />
        {value && (
          <Marker
            position={[value.lat, value.lng]}
            icon={PIN_MINE}
            draggable={!readOnly}
            eventHandlers={{
              dragend(event) {
                const point = event.target.getLatLng();
                onChange?.({ lat: point.lat, lng: point.lng, accuracy: null, source: 'manual' });
              },
            }}
          />
        )}
        {value && approximate && (
          <Circle center={[value.lat, value.lng]} radius={APPROXIMATE_RADIUS_M} pathOptions={{ color: '#1cb0f6', weight: 2, fillOpacity: 0.12 }} />
        )}
        {showAccuracy && (
          <Circle center={[value.lat, value.lng]} radius={value.accuracy} pathOptions={{ color: '#1cb0f6', weight: 1, fillOpacity: 0.1 }} />
        )}
        {!readOnly && <ClickToPlace onChange={onChange} />}
        <FocusOn lat={value?.lat} lng={value?.lng} token={focusToken} />
        <MapResizer />
      </MapContainer>
    </div>
  );
}
