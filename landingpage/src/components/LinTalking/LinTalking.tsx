import { useEffect, useState } from 'react';
import { cx } from '../../utils/cx';
import styles from './LinTalking.module.scss';
import { LIN } from '../../data/assets';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

type Props = { text: string };

// Tiempos (ms) — ajústalos a tu gusto.
const START_DELAY = 500; // Lin en base antes de empezar a hablar
const CHAR_MS = 45; // velocidad del texto (más alto = más lento)
const END_DELAY = 600; // se queda en la pose de hablar un momento tras terminar

// Lin "habla": base → pausa → pose de hablar FIJA mientras sale el texto → pausa → base.
// La imagen solo cambia 2 veces; no hay cambios por palabra.
export default function LinTalking({ text }: Props) {
  const { ref, inView } = useInView<HTMLDivElement>(0.5);
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  const [talking, setTalking] = useState(false);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setShown(text.length);
      setTalking(false);
      return;
    }

    setShown(0);
    setTalking(false);
    const timers: number[] = [];
    let interval = 0;

    timers.push(
      window.setTimeout(() => {
        setTalking(true);
        let i = 0;
        interval = window.setInterval(() => {
          i += 1;
          setShown(i);
          if (i >= text.length) {
            window.clearInterval(interval);
            timers.push(window.setTimeout(() => setTalking(false), END_DELAY));
          }
        }, CHAR_MS);
      }, START_DELAY),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(interval);
    };
  }, [inView, reduced, text, replay]);

  return (
    <div className={styles.wrap} ref={ref}>
      <p className={styles.bubble} aria-label={text}>
        <span aria-hidden="true">{text.slice(0, shown)}</span>
        <span className={styles.ghost} aria-hidden="true">
          {text.slice(shown)}
        </span>
      </p>

      <button
        type="button"
        className={styles.lin}
        onClick={() => setReplay((n) => n + 1)}
        aria-label="Lin saluda. Tócalo para que repita el mensaje."
      >
        <img className={cx(styles.base, !talking && styles.on)} src={LIN.base} alt="" width={1024} height={1024} draggable={false} />
        <img className={cx(styles.talk, talking && styles.on)} src={LIN.hablaAbierta} alt="" width={512} height={512} draggable={false} />
      </button>
    </div>
  );
}
