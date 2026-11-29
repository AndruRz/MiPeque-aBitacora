import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import styles from './Historia.module.scss';
import { HISTORIA } from '../../data/nosotros';
import { cx } from '../../utils/cx';

export default function Historia() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  // Marca como activa la tarjeta que pasa por el centro de la pantalla.
  useEffect(() => {
    const items = stepRefs.current.filter((el): el is HTMLLIElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: '-40% 0px -40% 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = HISTORIA[active];

  return (
    <section className={styles.section} id="historia" aria-labelledby="historia-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.title} id="historia-title">
            Cómo empezó todo
          </h2>
          <p className={styles.sub}>De un proyecto de clase a una idea que quiere crecer con su comunidad.</p>
        </div>

        <div className={styles.layout}>
          <ol className={styles.timeline}>
            {HISTORIA.map((step, i) => (
              <li
                key={step.title}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                data-index={i}
                className={cx(styles.step, i === active && styles.stepOn)}
                style={{ '--i': i, '--bg': step.background } as CSSProperties}
              >
                <span className={styles.dot} aria-hidden="true">
                  {i + 1}
                </span>
                <div className={styles.card}>
                  {/* Solo móvil: el personaje va dentro de la tarjeta */}
                  <div className={styles.cardPic} style={{ '--bg': step.background } as CSSProperties} aria-hidden="true">
                    <img src={step.image} alt="" width={1024} height={1024} loading="lazy" draggable={false} />
                  </div>
                  <div className={styles.cardBody}>
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                    <p className={styles.text}>{step.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          {/* Imagen fija: cambia según la tarjeta activa */}
          <div className={styles.side} aria-hidden="true">
            <div className={styles.stage} style={{ '--bg': current.background } as CSSProperties}>
              {HISTORIA.map((step, i) => (
                <img
                  key={step.title}
                  className={cx(styles.pic, i === active && styles.picOn)}
                  src={step.image}
                  alt=""
                  width={1024}
                  height={1024}
                  draggable={false}
                />
              ))}
            </div>
            <p className={styles.who} key={active}>
              {current.who}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
