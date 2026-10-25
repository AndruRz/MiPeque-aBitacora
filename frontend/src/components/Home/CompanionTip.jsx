import { getCompanion } from '../../helpers/companions';
import { tipOfTheDay } from '../../helpers/companionTips';
import styles from './CompanionTip.module.scss';

/** Consejo del día de tu compañero (cambia una vez al día). */
export default function CompanionTip({ companionId }) {
  const companion = getCompanion(companionId);
  if (!companion) return null;

  return (
    <section className={styles.card} aria-label={`Consejo de ${companion.name}`}>
      <div className={styles.avatar} style={{ backgroundColor: companion.background, borderColor: companion.accent }} aria-hidden="true">
        <img src={companion.image} alt="" width="64" height="64" />
      </div>
      <div className={styles.body}>
        <p className={styles.who}>{companion.name} te aconseja hoy</p>
        <p className={styles.text}>{tipOfTheDay(companionId)}</p>
      </div>
    </section>
  );
}
