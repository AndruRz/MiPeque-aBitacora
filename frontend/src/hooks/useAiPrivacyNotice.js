import { useCallback, useEffect, useState } from 'react';
import { AI_PRIVACY_KEY } from '../helpers/aiMessages';
import { getItem, setItem } from '../services/storage';

export function useAiPrivacyNotice() {
  const [accepted, setAccepted] = useState(null);

  useEffect(() => {
    let active = true;
    getItem(AI_PRIVACY_KEY).then((value) => {
      if (active) setAccepted(value === true);
    });
    return () => {
      active = false;
    };
  }, []);

  const accept = useCallback(() => {
    setAccepted(true);
    setItem(AI_PRIVACY_KEY, true);
  }, []);

  return { loaded: accepted !== null, accepted: accepted === true, accept };
}
