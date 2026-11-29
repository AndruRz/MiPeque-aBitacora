import { useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import styles from './Hero.module.scss';
import { HERO } from '../../data/assets';
import Button from '../Button/Button';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const RAIN = ['#58cc02', '#1cb0f6', '#ff9600', '#ffc800', '#ce82ff'];

type Piece = { id: number; x: number; y: number; dx: number; dy: number; rot: number; w: number; color: string };

let nextId = 0;

// Posiciones (en %) sobre la ilustración del hero.
const SPARKLES = [
  { x: 34, y: 45, s: 3.6, d: 0 },
  { x: 64.5, y: 52, s: 3, d: 0.8 },
  { x: 40.5, y: 74.5, s: 2.4, d: 1.5 },
  { x: 46.8, y: 32, s: 2.6, d: 2.1 },
];

export default function Hero() {
  const stageRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const [pieces, setPieces] = useState<Piece[]>([]);

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = stageRef.current;
    if (!el || reduced || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${(x * 6).toFixed(2)}deg`);
  };

  const onLeave = () => {
    stageRef.current?.style.setProperty('--tilt-x', '0deg');
    stageRef.current?.style.setProperty('--tilt-y', '0deg');
  };

  const burst = (e: MouseEvent<HTMLButtonElement>) => {
    const el = stageRef.current;
    if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    // Clic con teclado: e.clientX es 0, así que se lanza desde el centro.
    const fromKeyboard = e.detail === 0;
    const x = fromKeyboard ? r.width / 2 : e.clientX - r.left;
    const y = fromKeyboard ? r.height / 2 : e.clientY - r.top;
    const batch: Piece[] = Array.from({ length: 22 }, (_, i) => ({
      id: nextId++,
      x,
      y,
      dx: (Math.random() - 0.5) * 360,
      dy: -(Math.random() * 220 + 70),
      rot: Math.random() * 720 - 360,
      w: 6 + Math.random() * 7,
      color: RAIN[i % RAIN.length],
    }));
    const ids = new Set(batch.map((p) => p.id));
    setPieces((prev) => [...prev, ...batch]);
    window.setTimeout(() => setPieces((prev) => prev.filter((p) => !ids.has(p.id))), 1400);
  };

  return (
    <section className={styles.hero} id="inicio" aria-labelledby="hero-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 className={styles.title} id="hero-title">
            Descubre la naturaleza que te rodea
          </h1>
          <p className={styles.lead}>
            Mi Pequeña Bitácora es tu cuaderno de campo en el bolsillo. Registra lo que ves, aprende
            qué es y compártelo con otros exploradores, siempre con Lin y sus amigos.
          </p>
          <div className={styles.actions}>
            <Button href="#empieza">Empieza tu bitácora</Button>
            <Button href="#que-es" variant="outline">
              Conoce a Lin
            </Button>
          </div>
        </div>

        <button
          ref={stageRef}
          type="button"
          className={styles.stage}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          onClick={burst}
          aria-label="Lin y sus amigos Rufo, Iris, Bruno y Pepa exploran el bosque y descubren una mariposa azul. Tócalos para lanzar confeti."
        >
          <span className={styles.tilt}>
            <span className={styles.float}>
              <img
                className={styles.art}
                src={HERO.small}
                srcSet={`${HERO.small} 1200w, ${HERO.large} 2000w`}
                sizes="(min-width: 900px) 58vw, 100vw"
                width={2400}
                height={1792}
                alt=""
                fetchPriority="high"
                draggable={false}
              />

              <span className={styles.fx} aria-hidden="true">
                {SPARKLES.map((s, i) => (
                  <svg
                    key={i}
                    className={styles.sparkle}
                    viewBox="0 0 24 24"
                    style={{ '--x': `${s.x}%`, '--y': `${s.y}%`, '--s': `${s.s}%`, '--d': `${s.d}s` } as CSSProperties}
                  >
                    <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill="#fff" />
                  </svg>
                ))}

                <span className={styles.flash} />
                <span className={`${styles.ring} ${styles.ringBlue}`} style={{ '--x': '47%', '--y': '35.5%', '--s': '9%' } as CSSProperties} />
                <span className={`${styles.ring} ${styles.ringBlue}`} style={{ '--x': '41%', '--y': '19%', '--s': '6%', '--d': '0.6s' } as CSSProperties} />
                <span className={`${styles.ring} ${styles.ringOrange}`} style={{ '--x': '59.5%', '--y': '79%', '--s': '6%', '--d': '1.2s' } as CSSProperties} />

                <span className={styles.note} style={{ '--d': '0s' } as CSSProperties}>♪</span>
                <span className={styles.note} style={{ '--d': '0.9s' } as CSSProperties}>♫</span>
                <span className={styles.note} style={{ '--d': '1.8s' } as CSSProperties}>♪</span>
              </span>
            </span>
          </span>

          <span className={styles.burst} aria-hidden="true">
            {pieces.map((p) => (
              <span
                key={p.id}
                className={styles.bp}
                style={
                  {
                    '--x': `${p.x}px`,
                    '--y': `${p.y}px`,
                    '--dx': `${p.dx}px`,
                    '--dy': `${p.dy}px`,
                    '--rot': `${p.rot}deg`,
                    '--w': `${p.w}px`,
                    '--c': p.color,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        </button>
      </div>
    </section>
  );
}
