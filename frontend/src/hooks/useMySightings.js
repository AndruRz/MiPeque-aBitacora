import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { SYNC, VISIBILITY } from '../helpers/sightings';
import * as store from '../services/sightingStore';
import { isSyncing, subscribeSyncing, syncAll } from '../services/sightingSync';

const byDateDesc = (a, b) => String(b.observedAt).localeCompare(String(a.observedAt));

/**
 * Los avistamientos de esta persona guardados en el celular (se actualiza solo cuando algo cambia).
 * pending: cuántos esperan subirse · syncing: hay una subida en curso · sync(): subir ahora
 */
export function useMySightings(ownerUid) {
  const [state, setState] = useState({ ownerUid: null, items: [], error: null });
  const syncing = useSyncExternalStore(subscribeSyncing, isSyncing);

  useEffect(() => {
    let active = true;

    const load = () =>
      store
        .listSightings(ownerUid)
        .then((items) => active && setState({ ownerUid, items: items.sort(byDateDesc), error: null }))
        .catch((error) => active && setState({ ownerUid, items: [], error }));

    load();
    const unsubscribe = store.subscribe(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [ownerUid]);

  const sync = useCallback(() => syncAll(ownerUid).catch(() => {}), [ownerUid]);
  const ready = state.ownerUid === ownerUid;
  const items = ready ? state.items : [];

  return {
    items,
    loading: !ready,
    error: ready ? state.error : null,
    syncing,
    pending: items.filter(
      (item) => item.visibility !== VISIBILITY.DEVICE && (item.syncStatus === SYNC.PENDING || item.syncStatus === SYNC.ERROR)
    ).length,
    sync,
  };
}
