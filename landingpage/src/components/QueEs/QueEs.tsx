import styles from './QueEs.module.scss';
import FeatureRow from '../FeatureRow/FeatureRow';
import LinTalking from '../LinTalking/LinTalking';
import Button from '../Button/Button';
import { INTERESTS } from '../../data/content';

export default function QueEs() {
  return (
    <section className={styles.section} id="que-es" aria-label="Qué es Mi Pequeña Bitácora">
      <FeatureRow
        title="Un cuaderno de campo que te acompaña"
        media={<LinTalking text="¡Hola! Soy Lin. Yo llevo el mapa, tú pones la curiosidad." />}
      >
        <p>
          Mi Pequeña Bitácora te ayuda a reconocer lo que vive cerca de ti. Guardas cada hallazgo con foto
          y lugar, lees fichas claras de cada especie y ves qué han encontrado otras personas en tu zona.
        </p>
        <ul className={styles.pills} aria-label="Lo que puedes registrar">
          {INTERESTS.map((item) => (
            <li key={item.id} className={styles.pill}>
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </li>
          ))}
        </ul>
        <div className={styles.more}>
          <p className={styles.moreText}>¿Quieres saber por qué nació Mi Pequeña Bitácora y quiénes la hacen?</p>
          <Button href="#/nosotros" variant="outline">
            Descubre más
          </Button>
        </div>
      </FeatureRow>
    </section>
  );
}
