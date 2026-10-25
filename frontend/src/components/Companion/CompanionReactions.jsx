import { useCallback, useEffect, useRef, useState } from 'react';
import { REACTION_POSE, reactionText } from '../../helpers/companionReactions';
import { localDay } from '../../helpers/progress';
import { useAuth } from '../../hooks/useAuth';
import { useProgress } from '../../hooks/useProgress';
import { emit, on } from '../../services/appEvents';
import { updateProgress } from '../../services/progressStore';
import CompanionFace from './CompanionFace';
import styles from './CompanionReactions.module.scss';

const DURATION_MS = 4500;
const MAX_QUEUE = 3;

/**
 * El compañero reacciona a lo que haces: un aviso corto con su cara y una frase.
 * Va una sola vez en UserRoutes. También vigila las misiones y las insignias para celebrarlas.
 */
export default function CompanionReactions() {
  const { user } = useAuth();
  const progress = useProgress(user);
  const ready = user.onboardingCompleted === true;
  const companionId = user.companion ?? 'lin';
  const [queue, setQueue] = useState([]);
  const current = queue[0] ?? null;
  const celebrated = useRef('');

  const react = useCallback(
    (event, data) => {
      const item = { id: `${Date.now()}-${Math.random()}`, text: reactionText(companionId, event, data), pose: REACTION_POSE[event] ?? 'celebra' };
      setQueue((items) => [...items, item].slice(-MAX_QUEUE));
    },
    [companionId]
  );

  // Cada aviso dura unos segundos y pasa al siguiente
  useEffect(() => {
    if (!current) return undefined;
    const timer = setTimeout(() => setQueue((items) => items.slice(1)), DURATION_MS);
    return () => clearTimeout(timer);
  }, [current]);

  // Lo que haces en la app
  useEffect(() => {
    if (!ready) return undefined;
    const offs = [
      on('reaction:request', ({ event, data }) => react(event, data)),
      on('sighting:created', ({ first }) => react(first ? 'first_sighting' : 'sighting_saved')),
      on('sighting:published', () => react('sighting_published')),
      on('species:set', () => react('species_set')),
      on('comment:posted', () => {
        react('comment_posted');
        const day = localDay();
        updateProgress(user.uid, (p) => ({ ...p, commentDays: { ...p.commentDays, [day]: (p.commentDays[day] ?? 0) + 1 } }));
      }),
    ];
    return () => offs.forEach((off) => off());
  }, [ready, react, user.uid]);

  // Misión cumplida e insignias nuevas
  const { loading, mission, stored, badges, today } = progress;
  useEffect(() => {
    if (!ready || loading || !stored) return;

    if (mission.done && stored.celebratedDay !== today && celebrated.current !== today) {
      celebrated.current = today;
      updateProgress(user.uid, (p) => ({ ...p, celebratedDay: today, missionsDone: p.missionsDone + 1 }));
      emit('reaction:request', { event: 'mission_done', data: mission.short });
      return;
    }

    const ids = badges.map((badge) => badge.id);
    if (stored.badgesSeen === null) {
      // primera vez que se miran: se guardan en silencio para no avisar de las que ya tenía
      updateProgress(user.uid, (p) => ({ ...p, badgesSeen: ids }));
      return;
    }
    const fresh = badges.filter((badge) => !stored.badgesSeen.includes(badge.id));
    if (fresh.length > 0) {
      updateProgress(user.uid, (p) => ({ ...p, badgesSeen: ids }));
      emit('reaction:request', { event: 'badge', data: fresh[0].title });
    }
  }, [ready, loading, stored, mission, badges, today, user.uid]);

  if (!current) return null;

  return (
    <button key={current.id} type="button" className={styles.toast} onClick={() => setQueue((items) => items.slice(1))} aria-live="polite">
      <CompanionFace companionId={companionId} pose={current.pose} size={64} />
      <span className={styles.text}>{current.text}</span>
    </button>
  );
}
