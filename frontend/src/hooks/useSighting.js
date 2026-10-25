import { useCallback, useEffect, useState } from 'react';
import { fetchSighting } from '../services/sightingService';
import * as store from '../services/sightingStore';

/** Primero busca en el celular (los tuyos); si no está, lo pide al servidor (públicos de la comunidad). */
async function findSighting(id, ownerUid) {
  const local = await store.getSighting(id).catch(() => null);
  if (local && local.ownerUid === ownerUid) return { data: local, mine: true };

  const remote = await fetchSighting(id);
  return { data: remote, mine: remote.ownerUid === ownerUid };
}

export function useSighting(id, ownerUid) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ key: null, data: null, mine: false, error: null });
  const key = `${id}:${ownerUid}:${attempt}`;

  useEffect(() => {
    let active = true;

    findSighting(id, ownerUid)
      .then((found) => active && setState({ key, ...found, error: null }))
      .catch((error) => active && setState({ key, data: null, mine: false, error }));

    // Si es tuyo y cambia en el celular (sincronización, edición), se refresca solo
    const unsubscribe = store.subscribe(() => {
      store
        .getSighting(id)
        .then((local) => {
          if (active && local && local.ownerUid === ownerUid) setState({ key, data: local, mine: true, error: null });
        })
        .catch(() => {});
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [id, ownerUid, key]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const ready = state.key === key;

  return {
    sighting: ready ? state.data : null,
    mine: ready ? state.mine : false,
    error: ready ? state.error : null,
    loading: !ready,
    retry,
  };
}
