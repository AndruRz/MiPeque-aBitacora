import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ZoneContext } from './zoneContext';
import { STORAGE_KEYS } from '../helpers/constants';
import { cellKey, isPoint, pointKey } from '../helpers/geo';
import { useAuth } from '../hooks/useAuth';
import { useMySightings } from '../hooks/useMySightings';
import { getCurrentPosition } from '../services/deviceCapture';
import * as storage from '../services/storage';

const GIVE_UP_MS = 4000;
const REFRESH_MS = 10 * 60 * 1000;
const round = (value) => Math.round(value * 100) / 100;

export default function ZoneProvider({ children }) {
  const { user } = useAuth();
  const mine = useMySightings(user?.uid);
  const [saved, setSaved] = useState({ loaded: false, point: null });
  const [gps, setGps] = useState({ done: false, point: null });
  const [gaveUp, setGaveUp] = useState(false);
  const lastLocated = useRef(0);

  useEffect(() => {
    let active = true;
    storage.getItem(STORAGE_KEYS.zone).then((value) => {
      if (active) setSaved({ loaded: true, point: isPoint(value) ? value : null });
    });
    const timer = setTimeout(() => setGaveUp(true), GIVE_UP_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const locate = useCallback(async () => {
    lastLocated.current = Date.now();
    try {
      const position = await getCurrentPosition();
      const point = { lat: round(position.lat), lng: round(position.lng) };
      setGps({ done: true, point });
      storage.setItem(STORAGE_KEYS.zone, point);
    } catch {
      setGps((current) => ({ ...current, done: true }));
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(locate, 0);
    const onVisible = () => {
      if (!document.hidden && Date.now() - lastLocated.current > REFRESH_MS) locate();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(first);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [locate]);

  const lastKnown = mine.items.find((item) => item.location)?.location ?? null;
  const point = gps.point ?? saved.point ?? (lastKnown ? { lat: round(lastKnown.lat), lng: round(lastKnown.lng) } : null);
  const source = gps.point ? 'gps' : saved.point ? 'saved' : lastKnown ? 'last' : null;
  const lat = point?.lat ?? null;
  const lng = point?.lng ?? null;
  const resolving = point === null && !gaveUp && !(gps.done && saved.loaded);

  const value = useMemo(() => {
    const zone = lat === null ? null : { lat, lng, source };
    const pending = resolving ? 'wait' : null;
    return {
      zone,
      key: pending ?? pointKey(zone),
      cell: pending ?? cellKey(zone),
      resolving,
    };
  }, [lat, lng, source, resolving]);

  return <ZoneContext.Provider value={value}>{children}</ZoneContext.Provider>;
}
