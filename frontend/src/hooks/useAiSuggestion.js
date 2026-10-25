import { useCallback, useEffect, useRef, useState } from 'react';
import { AI_RESULT } from '../helpers/aiMessages';

const IDLE = { phase: 'idle', status: null, items: [], note: null, runId: 0 };

export function useAiSuggestion(fetchSuggestion) {
  const [state, setState] = useState(IDLE);
  const lastCall = useRef(0);
  const fetchRef = useRef(fetchSuggestion);

  useEffect(() => {
    fetchRef.current = fetchSuggestion;
  }, [fetchSuggestion]);

  const ask = useCallback(async () => {
    const call = Date.now();
    lastCall.current = call;
    setState({ phase: 'loading', status: null, items: [], note: null, runId: call });

    let data;
    try {
      data = await fetchRef.current();
    } catch {
      data = { status: AI_RESULT.UNAVAILABLE, suggestions: [], companionNote: null };
    }
    if (lastCall.current !== call) return;

    const hasItems = data.status === AI_RESULT.OK && data.suggestions.length > 0;
    setState({
      phase: 'done',
      status: hasItems ? AI_RESULT.OK : data.status === AI_RESULT.OK ? AI_RESULT.NOT_SURE : data.status,
      items: hasItems ? data.suggestions : [],
      note: data.companionNote ?? null,
      runId: call,
    });
  }, []);

  const dismiss = useCallback(() => {
    lastCall.current = 0;
    setState(IDLE);
  }, []);

  return { ...state, loading: state.phase === 'loading', ask, dismiss };
}
