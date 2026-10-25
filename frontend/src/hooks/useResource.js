import { useCallback, useEffect, useState } from 'react';

export function useResource(fetcher, arg) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ token: null, data: null, error: null });
  const token = `${arg}:${attempt}`;

  useEffect(() => {
    let active = true;
    const currentToken = `${arg}:${attempt}`;

    fetcher(arg)
      .then((data) => active && setState({ token: currentToken, data, error: null }))
      .catch((error) => active && setState({ token: currentToken, data: null, error }));

    return () => {
      active = false;
    };
  }, [fetcher, arg, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const ready = state.token === token;

  return {
    data: ready ? state.data : null,
    error: ready ? state.error : null,
    loading: !ready,
    retry,
  };
}
