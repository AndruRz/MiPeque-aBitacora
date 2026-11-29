import styles from './CtaFinal.module.scss';
import { APP_URL } from '../../data/constants';
import { LIN } from '../../data/assets';
import Button from '../Button/Button';
import ConfettiRain from '../ConfettiRain/ConfettiRain';
import LinFigure from '../LinFigure/LinFigure';

export default function CtaFinal() {
  return (
    <section className={styles.section} id="empieza" aria-labelledby="cta-title">
      <div className={styles.inner}>
        <div className={styles.text}>
          <h2 className={styles.title} id="cta-title">
            Tu primera salida te espera
          </h2>
          <p className={styles.lead}>Abre tu bitácora y anota lo primero que encuentres hoy.</p>
          <div className={styles.actions}>
            <Button href={APP_URL}>Abrir la app</Button>
            <Button href="#como-funciona" variant="outline">
              Ver cómo funciona
            </Button>
          </div>
        </div>
        <div className={styles.stage}>
          <ConfettiRain palette={['#58cc02', '#1cb0f6', '#ff9600', '#ffc800']} count={9} />
          <LinFigure src={LIN.celebra} alt="Lin celebra con confeti" />
        </div>
      </div>
    </section>
  );
}
