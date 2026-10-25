import { useCallback, useEffect, useState } from 'react';
import { fetchPublicSightings } from '../services/sightingService';

const EMPTY = { key: null, items: [], hasMore: false, nextBefore: null, error: null };

/** Avistamientos públicos de toda la comunidad, del más nuevo al más viejo, de 20 en 20. */
export function useCommunitySightings() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(EMPTY);
  const [loadingMore, setLoadingMore] = useState(false);
  const [notice, setNotice] = useState('');
  const key = String(attempt);

  useEffect(() => {
    let active = true;

    fetchPublicSightings()
      .then((data) => active && setState({ key, items: data.items, hasMore: data.hasMore, nextBefore: data.nextBefore, error: null }))
      .catch((error) => active && setState({ ...EMPTY, key, error }));

    return () => {
      active = false;
    };
  }, [key]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !state.hasMore) return;
    setLoadingMore(true);
    setNotice('');
    try {
      const data = await fetchPublicSightings({ before: state.nextBefore });
      setState((current) =>
        current.key === key
          ? { ...current, items: [...current.items, ...data.items], hasMore: data.hasMore, nextBefore: data.nextBefore }
          : current
      );
    } catch (error) {
      setNotice(error.message);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, state.hasMore, state.nextBefore, key]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const ready = state.key === key;

  return {
    items: ready ? state.items : [],
    loading: !ready,
    error: ready ? state.error : null,
    hasMore: ready && state.hasMore,
    loadingMore,
    notice,
    loadMore,
    retry,
  };
}
