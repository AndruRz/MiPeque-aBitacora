import styles from './ComoFunciona.module.scss';
import FeatureRow from '../FeatureRow/FeatureRow';
import LinFigure from '../LinFigure/LinFigure';
import { STEPS } from '../../data/content';

export default function ComoFunciona() {
  return (
    <section className={styles.section} id="como-funciona" aria-labelledby="como-title">
      <div className={styles.head}>
        <h2 className={styles.title} id="como-title">
          Así de simple es explorar
        </h2>
        <p className={styles.sub}>Tres pasos y tu primer hallazgo ya está en la bitácora.</p>
      </div>

      <ol className={styles.steps}>
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <FeatureRow
              level="h3"
              title={step.title}
              reverse={i % 2 === 1}
              badge={<span className={styles.badge} aria-hidden="true">{i + 1}</span>}
              media={<LinFigure src={step.image} alt={step.alt} delay={i * 0.5} />}
            >
              <p>{step.text}</p>
            </FeatureRow>
          </li>
        ))}
      </ol>
    </section>
  );
}
