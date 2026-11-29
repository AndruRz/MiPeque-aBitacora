import styles from './Funciones.module.scss';
import FeatureRow from '../FeatureRow/FeatureRow';
import LinFigure from '../LinFigure/LinFigure';
import { LIN } from '../../data/assets';
import { FEATURES } from '../../data/content';

export default function Funciones() {
  return (
    <section className={styles.section} id="funciones" aria-label="Funciones de la app">
      <FeatureRow
        title="Todo lo que cabe en tu bitácora"
        reverse
        media={<LinFigure src={LIN.observa} alt="Lin mira con una lupa" />}
      >
        <ul className={styles.list}>
          {FEATURES.map((f) => (
            <li key={f.title} className={styles.item}>
              <span className={styles.icon} aria-hidden="true">
                {f.icon}
              </span>
              <div>
                <h3 className={styles.itemTitle}>{f.title}</h3>
                <p className={styles.itemText}>{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </FeatureRow>
    </section>
  );
}
