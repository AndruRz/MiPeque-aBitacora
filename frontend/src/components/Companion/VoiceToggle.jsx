import { getCompanion } from '../../helpers/companions';
import { useVoicePreference } from '../../hooks/useVoicePreference';
import { isVoiceAvailable, speak, stop } from '../../services/voice';
import styles from './VoiceToggle.module.scss';

/** Interruptor de Perfil para volver a activar (o apagar) la voz del compañero. */
export default function VoiceToggle({ companionId }) {
  const voice = useVoicePreference();
  const companion = getCompanion(companionId);
  const name = companion?.name ?? 'Lin';
  const available = isVoiceAvailable();

  const toggle = () => {
    const next = !voice.enabled;
    voice.setEnabled(next);
    // dentro del toque: prueba la voz al activarla y deja el audio desbloqueado en iPhone
    if (next) speak(`¡Hola! Soy ${name}.`, companion?.id ?? 'lin');
    else stop();
  };

  return (
    <div className={styles.row}>
      <div className={styles.labels}>
        <span className={styles.title}>Voz de {name}</span>
        <span className={styles.hint}>
          {available ? `${name} te lee en voz alta lo que te cuenta.` : 'Este dispositivo no tiene voz disponible.'}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={voice.enabled}
        aria-label={`Voz de ${name}`}
        className={`${styles.switch} ${voice.enabled ? styles.on : ''}`}
        disabled={!available || !voice.loaded}
        onClick={toggle}
      >
        <span className={styles.thumb} />
      </button>
    </div>
  );
}
