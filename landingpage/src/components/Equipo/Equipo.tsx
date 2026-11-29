import type { CSSProperties } from 'react';
import styles from './Equipo.module.scss';
import LinFigure from '../LinFigure/LinFigure';
import { TEAM } from '../../data/nosotros';

export default function Equipo() {
  return (
    <section className={styles.section} id="equipo" aria-labelledby="equipo-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.title} id="equipo-title">
            El equipo detrás de Lin
          </h2>
          <p className={styles.sub}>Tres compañeros, tres animales y una misma curiosidad por la naturaleza.</p>
        </div>

        <ul className={styles.grid}>
          {TEAM.map((dev, i) => (
            <li key={dev.id} className={styles.card}>
              <div className={styles.photo} style={{ '--bg': dev.background } as CSSProperties}>
                <LinFigure src={dev.image} alt={`${dev.name}, ${dev.animal.toLowerCase()}`} delay={i * 0.5} />
              </div>
              <h3 className={styles.name}>{dev.name}</h3>
              <p className={styles.meta}>
                {dev.animal} · {dev.role}
              </p>
              <p className={styles.bio}>{dev.bio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
