import CompanionFace from '../Companion/CompanionFace';
import { getCompanion } from '../../helpers/companions';
import { tipOfTheDay } from '../../helpers/companionTips';
import styles from './CompanionTip.module.scss';

/** El compañero en el "escenario" del Inicio: su cara grande y su consejo del día en un globo de diálogo. */
export default function CompanionTip({ companionId, pose = 'habla_abierta' }) {
  const companion = getCompanion(companionId);
  if (!companion) return null;

  return (
    <section className={styles.stage} aria-label={`Consejo de ${companion.name}`}>
      <CompanionFace companionId={companionId} pose={pose} size={96} alt={`${companion.name}, tu compañero`} />
      <div className={styles.bubble}>
        <p className={styles.who}>{companion.name} te aconseja hoy</p>
        <p className={styles.text}>{tipOfTheDay(companionId)}</p>
      </div>
    </section>
  );
}
