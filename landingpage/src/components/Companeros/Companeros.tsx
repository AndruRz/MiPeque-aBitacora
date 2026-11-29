import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import styles from './Companeros.module.scss';
import { COMPANIONS } from '../../data/companions';
import type { CompanionId } from '../../data/companions';
import { cx } from '../../utils/cx';

export default function Companeros() {
  const [activeId, setActiveId] = useState<CompanionId>(COMPANIONS[0].id);
  const [happy, setHappy] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const active = COMPANIONS.find((c) => c.id === activeId) ?? COMPANIONS[0];

  // Toque en móvil: celebra un momento y vuelve a su pose.
  const cheer = () => {
    setHappy(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHappy(false), 1300);
  };

  return (
    <section className={styles.section} id="companeros" aria-labelledby="comp-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.title} id="comp-title">
            Conoce a los amigos de Lin
          </h2>
          <p className={styles.sub}>
            En tu perfil eliges un compañero. Cada uno tiene su manera de explorar.
          </p>
        </div>

        <div className={styles.tabs} role="group" aria-label="Elige un compañero">
          {COMPANIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={cx(styles.tab, c.id === activeId && styles.tabActive)}
              aria-pressed={c.id === activeId}
              onClick={() => {
                setActiveId(c.id);
                setHappy(false);
              }}
            >
              <img src={c.portrait} alt="" width={40} height={40} />
              {c.name}
            </button>
          ))}
        </div>

        <div className={styles.panel}>
          <button
            type="button"
            className={styles.stage}
            style={{ '--bg': active.background } as CSSProperties}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHappy(true)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setHappy(false)}
            onClick={cheer}
            aria-label={`${active.name}, el ${active.species.toLowerCase()}. Tócalo para que celebre.`}
          >
            <img
              key={active.id}
              className={styles.pose}
              src={happy ? active.happy : active.idle}
              alt=""
              width={1024}
              height={1024}
              draggable={false}
            />
            {/* Precarga de la pose feliz */}
            <img src={active.happy} alt="" className={styles.preload} />
          </button>

          <div className={styles.info} aria-live="polite">
            <h3 className={styles.name}>{active.name}</h3>
            <p className={styles.meta}>
              {active.species}. Lo suyo: {active.trait.toLowerCase()}.
            </p>
            <p className={styles.story}>{active.story}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
