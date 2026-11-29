import styles from './Futuro.module.scss';
import FeatureRow from '../FeatureRow/FeatureRow';
import LinFigure from '../LinFigure/LinFigure';
import { LIN } from '../../data/assets';
import { FUTURO } from '../../data/nosotros';

export default function Futuro() {
  return (
    <section className={styles.section} id="futuro" aria-label="Hacia dónde vamos">
      <FeatureRow
        title="Esto apenas empieza"
        media={<LinFigure src={LIN.mapa} alt="Lin con su mapa, mirando hacia adelante" />}
      >
        <p>
          Mi Pequeña Bitácora nació en un salón, pero quiere crecer en el campo, en los parques y en las
          aulas. Cada persona que registra un hallazgo ayuda a que el mapa se llene de vida.
        </p>
        <ul className={styles.list}>
          {FUTURO.map((item) => (
            <li key={item.text} className={styles.item}>
              <span className={styles.icon} aria-hidden="true">
                {item.icon}
              </span>
              <span className={styles.itemText}>{item.text}</span>
            </li>
          ))}
        </ul>
      </FeatureRow>
    </section>
  );
}
