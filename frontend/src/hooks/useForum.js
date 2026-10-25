import { useCallback, useEffect, useState } from 'react';
import { friendlyError } from '../helpers/general';

const POLL_MS = 15000;
const EMPTY = { key: null, items: [], hasMore: false, error: null };

/** Une la primera página recién traída con lo que la persona ya tenía cargado (comentarios más viejos). */
function mergeLatest(current, fresh) {
  if (!fresh.hasMore) return { ...current, items: fresh.comments, hasMore: false, error: null };

  const oldestFresh = fresh.comments[fresh.comments.length - 1].id;
  const tail = current.items.filter((item) => item.id < oldestFresh);
  return {
    ...current,
    items: [...fresh.comments, ...tail],
    hasMore: tail.length > 0 ? current.hasMore : true,
    error: null,
  };
}

/**
 * Foro de un hilo (una especie o un avistamiento): lista (más nuevos primero), paginación, comentar y borrar.
 * Se refresca solo cada 15 s mientras la pantalla está visible.
 *  api: { listComments(id, { before }), createComment(id, text), deleteComment(id, commentId) }
 *       (speciesForumApi en speciesService.js · sightingForumApi en sightingService.js)
 */
export function useForum(api, threadId) {
  const { listComments, createComment, deleteComment } = api;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(EMPTY);
  const [loadingMore, setLoadingMore] = useState(false);
  const [notice, setNotice] = useState('');
  const key = `${threadId}:${attempt}`;

  useEffect(() => {
    let active = true;

    listComments(threadId)
      .then((data) => active && setState({ key, items: data.comments, hasMore: data.hasMore, error: null }))
      .catch((error) => active && setState({ ...EMPTY, key, error }));

    return () => {
      active = false;
    };
  }, [threadId, key, listComments]);

  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        const fresh = await listComments(threadId);
        setState((current) => (current.key === key ? mergeLatest(current, fresh) : current));
      } catch {
        // sin red por un momento: el siguiente intento lo resuelve
      }
    }, POLL_MS);

    return () => clearInterval(timer);
  }, [threadId, key, listComments]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !state.hasMore || state.items.length === 0) return;
    setLoadingMore(true);
    setNotice('');
    try {
      const before = state.items[state.items.length - 1].id;
      const data = await listComments(threadId, { before });
      setState((current) =>
        current.key === key ? { ...current, items: [...current.items, ...data.comments], hasMore: data.hasMore } : current
      );
    } catch (error) {
      setNotice(friendlyError(error));
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, state.hasMore, state.items, threadId, key, listComments]);

  /** Publica un comentario. Si falla, lanza el error para que el formulario lo muestre. */
  const send = useCallback(
    async (text) => {
      const comment = await createComment(threadId, text);
      setState((current) =>
        current.key === key
          ? { ...current, error: null, items: [comment, ...current.items.filter((item) => item.id !== comment.id)] }
          : current
      );
    },
    [threadId, key, createComment]
  );

  const remove = useCallback(
    async (commentId) => {
      setNotice('');
      try {
        await deleteComment(threadId, commentId);
        setState((current) => ({ ...current, items: current.items.filter((item) => item.id !== commentId) }));
      } catch (error) {
        setNotice(friendlyError(error));
      }
    },
    [threadId, deleteComment]
  );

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
    send,
    remove,
    retry,
  };
}
