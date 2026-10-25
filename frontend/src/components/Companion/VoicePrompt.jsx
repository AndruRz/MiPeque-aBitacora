import { createPortal } from 'react-dom';
import { getCompanion } from '../../helpers/companions';
import { useAuth } from '../../hooks/useAuth';
import { useVoicePreference } from '../../hooks/useVoicePreference';
import { isVoiceAvailable, speak } from '../../services/voice';
import Button from '../Shared/Button';
import CompanionFace from './CompanionFace';
import styles from './VoicePrompt.module.scss';

/**
 * Pregunta una sola vez (cuando el perfil ya está listo) si la persona quiere escuchar a su compañero.
 * Es una preferencia de la app, no un permiso del sistema: se cambia cuando quiera en Perfil.
 * Va una sola vez en UserRoutes.
 */
export default function VoicePrompt() {
  const { user } = useAuth();
  const voice = useVoicePreference();
  const companion = getCompanion(user?.companion);

  const ready = user?.onboardingCompleted === true && companion;
  if (!ready || !voice.loaded || voice.decided || !isVoiceAvailable()) return null;

  const accept = () => {
    voice.setEnabled(true);
    // dentro del toque: además de probar la voz, deja el audio desbloqueado en iPhone
    speak(`¡Hola! Soy ${companion.name}. Así sonaré cuando te acompañe.`, companion.id);
  };

  return createPortal(
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label={`¿Quieres escuchar a ${companion.name}?`}>
      <div className={styles.sheet}>
        <CompanionFace companionId={companion.id} pose="habla_abierta" size={104} />
        <h2 className={styles.title}>¿Quieres escuchar a {companion.name}?</h2>
        <p className={styles.text}>
          {companion.name} puede decirte en voz alta lo que te cuenta. Usa la voz de tu celular, sin internet y sin gastar
          datos. Puedes cambiarlo cuando quieras en tu perfil.
        </p>
        <Button onClick={accept}>Sí, activar la voz</Button>
        <Button variant="ghost" onClick={() => voice.setEnabled(false)}>
          Ahora no
        </Button>
      </div>
    </div>,
    document.body,
  );
}
