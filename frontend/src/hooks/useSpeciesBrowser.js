import { useCallback, useEffect, useState } from 'react';
import { listSpecies, searchSpecies } from '../services/speciesService';
import { SEARCH_DEBOUNCE_MS, SEARCH_MIN_LENGTH } from '../helpers/species';
import { useDebouncedValue } from './useDebouncedValue';

const EMPTY = { key: null, items: [], page: 1, hasMore: false, error: null };

export function useSpeciesBrowser({ query, group }) {
  const debounced = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS);
  const searching = debounced.length >= SEARCH_MIN_LENGTH;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(EMPTY);
  const [loadingMore, setLoadingMore] = useState(false);

  const key = `${searching ? `s:${debounced.toLowerCase()}` : `l:${group}`}:${attempt}`;

  useEffect(() => {
    let active = true;

    const request = searching
      ? searchSpecies(debounced).then(({ items }) => ({ items, page: 1, hasMore: false }))
      : listSpecies({ group, page: 1 });

    request
      .then((data) => active && setState({ ...EMPTY, ...data, key }))
      .catch((error) => active && setState({ ...EMPTY, key, error }));

    return () => {
      active = false;
    };
  }, [key, searching, debounced, group]);

  const loadMore = useCallback(async () => {
    if (searching || loadingMore || !state.hasMore) return;
    setLoadingMore(true);
    try {
      const data = await listSpecies({ group, page: state.page + 1 });
      setState((current) =>
        current.key === key
          ? { ...current, items: [...current.items, ...data.items], page: data.page, hasMore: data.hasMore }
          : current
      );
    } catch (error) {
      setState((current) => (current.key === key ? { ...current, hasMore: false, error } : current));
    } finally {
      setLoadingMore(false);
    }
  }, [searching, loadingMore, state.hasMore, state.page, group, key]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const ready = state.key === key;

  return {
    items: ready ? state.items : [],
    loading: !ready,
    error: ready ? state.error : null,
    hasMore: ready && state.hasMore,
    loadingMore,
    searching,
    loadMore,
    retry,
  };
}
