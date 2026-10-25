import { useEffect, useMemo, useState } from 'react';
import { missionFor } from '../helpers/missions';
import { computeStats, earnedBadges, levelOf, localDay, pointsOf } from '../helpers/progress';
import { on } from '../services/appEvents';
import { getProgress } from '../services/progressStore';
import { useMySightings } from './useMySightings';

/**
 * Todo el progreso de la persona: estadísticas, nivel, insignias y la misión de hoy.
 * Se calcula con sus avistamientos del celular + un poco de estado guardado (comentarios, misiones cumplidas).
 */
export function useProgress(user) {
  const uid = user.uid;
  const mine = useMySightings(uid);
  const [saved, setSaved] = useState({ uid: null, data: null });

  useEffect(() => {
    let active = true;
    const load = () =>
      getProgress(uid).then((data) => {
        if (active) setSaved({ uid, data });
      });

    load();
    const off = on('progress:changed', load);
    return () => {
      active = false;
      off();
    };
  }, [uid]);

  const ready = !mine.loading && saved.uid === uid;
  const today = localDay();
  const stored = saved.uid === uid ? saved.data : null;
  const companionId = user.companion;

  return useMemo(() => {
    const stats = computeStats(mine.items, today);
    const missionsDone = stored?.missionsDone ?? 0;
    const mission = missionFor(companionId);
    const done = ready && mission.isDone({ items: mine.items, today, commentsToday: stored?.commentDays?.[today] ?? 0 });

    return {
      loading: !ready,
      stats,
      level: levelOf(pointsOf(stats, missionsDone)),
      badges: earnedBadges(stats, missionsDone),
      mission: { ...mission, done },
      stored,
      today,
    };
  }, [mine.items, ready, stored, today, companionId]);
}
