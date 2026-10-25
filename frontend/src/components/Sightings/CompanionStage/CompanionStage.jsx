import { IonIcon } from '@ionic/react';
import { close, volumeHigh, volumeMute } from 'ionicons/icons';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getCompanion } from '../../../helpers/companions';
import { poseImage } from '../../../helpers/poses';
import { useSpeakingPose } from '../../../hooks/useSpeakingPose';
import { useThinkingPose } from '../../../hooks/useThinkingPose';
import { useTypewriter } from '../../../hooks/useTypewriter';
import { useVoice } from '../../../hooks/useVoice';
import { useVoicePreference } from '../../../hooks/useVoicePreference';
import { isVoiceAvailable, unlockVoice } from '../../../services/voice';
import styles from './CompanionStage.module.scss';

const FRAME_POSES = ['piensa', 'accion', 'sorprendido', 'habla_abierta', 'habla_cerrada', 'triste', 'celebra'];
const DEFAULT_ACCENT = '#58cc02';

/**
 * Pantalla negra donde el compañero es el protagonista: aparece, piensa, "lo descubre", habla (con la boca
 * abriéndose y cerrándose mientras salen las letras) y al terminar muestra las opciones.
 *
 * - thinking: true mientras la IA trabaja (pose piensa ↔ acción + puntitos en el globo)
 * - text: lo que dice (null mientras piensa); restPose: pose al terminar de hablar
 * - revealed: false durante la pausa de sorpresa (el personaje se queda quieto antes de hablar)
 * - children: opciones / botones; solo aparecen cuando terminó de hablar
 */
export default function CompanionStage({
  companionId,
  companionName,
  thinking,
  text,
  restPose,
  revealed,
  onClose,
  children,
}) {
  const id = getCompanion(companionId) ? companionId : 'lin';
  const accent = getCompanion(id)?.accent ?? DEFAULT_ACCENT;

  const thinkingBeat = useThinkingPose(thinking);
  const speakText = revealed ? text : null;
  const voicePref = useVoicePreference();
  const voice = useVoice(speakText, id);
  const voiceOptions = { voiced: voice.voiced, rate: voice.rate, finished: voice.finished };
  const speakingPose = useSpeakingPose(speakText, restPose, voiceOptions);
  const typed = useTypewriter(speakText, voiceOptions);

  const pose = thinking ? thinkingBeat.pose : speakingPose;
  const isSpeaking = pose.startsWith('habla');
  // Con voz, las opciones aparecen cuando el personaje termina de hablar
  const showExtras = !thinking && typed.finished && (!voice.voiced || voice.finished);
  const canSpeak = isVoiceAvailable();

  const toggleVoice = () => {
    if (!voicePref.enabled) unlockVoice();
    voicePref.setEnabled(!voicePref.enabled);
  };

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Mientras está abierta, la página detrás (y la barra de Safari / la hora) también se ve negra
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    const previous = {
      html: document.documentElement.style.backgroundColor,
      body: document.body.style.backgroundColor,
      theme: meta?.getAttribute('content'),
    };

    document.documentElement.style.backgroundColor = '#000';
    document.body.style.backgroundColor = '#000';
    meta?.setAttribute('content', '#000000');

    return () => {
      document.documentElement.style.backgroundColor = previous.html;
      document.body.style.backgroundColor = previous.body;
      if (meta && previous.theme) meta.setAttribute('content', previous.theme);
    };
  }, []);

  const frames = FRAME_POSES.map((name) => ({ name, url: poseImage(id, name) })).filter((frame) => frame.url);
  const caption =
    thinkingBeat.beat < 2 ? `${companionName} está mirando tu foto…` : `${companionName} ya casi lo descubre…`;

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={`${companionName} te ayuda a identificar`}>
      <div className={styles.topBar}>
        {canSpeak ? (
          <button
            type="button"
            className={styles.round}
            onClick={toggleVoice}
            aria-pressed={voicePref.enabled}
            aria-label={voicePref.enabled ? `Silenciar a ${companionName}` : `Activar la voz de ${companionName}`}
          >
            <IonIcon icon={voicePref.enabled ? volumeHigh : volumeMute} />
          </button>
        ) : (
          <span />
        )}
        <button type="button" className={styles.round} onClick={onClose} aria-label="Cerrar">
          <IonIcon icon={close} />
        </button>
      </div>

      <div className={styles.content}>
        <div className={`${styles.stage} ${showExtras ? styles.compact : ''}`}>
          <span className={styles.glow} style={{ background: `radial-gradient(circle, ${accent}40 0%, transparent 65%)` }} />
          <div className={styles.float}>
            {frames.map((frame) => (
              <img
                key={frame.name}
                src={frame.url}
                alt=""
                draggable={false}
                className={`${styles.frame} ${frame.name === pose ? styles.active : ''} ${
                  frame.name === pose && !isSpeaking ? styles.pop : ''
                }`}
              />
            ))}
          </div>
        </div>

        {thinking && (
          <>
            <div className={styles.bubble} aria-hidden="true">
              <span className={styles.dots}>
                <i />
                <i />
                <i />
              </span>
            </div>
            <p className={styles.caption} role="status">
              {caption}
            </p>
          </>
        )}

        {!thinking && speakText && (
          <>
            <p className={styles.srOnly} role="status">
              {text}
            </p>
            <div className={styles.bubble} aria-hidden="true">
              <p className={styles.text}>
                {typed.shown}
                <span className={styles.rest}>{typed.rest}</span>
              </p>
            </div>
          </>
        )}

        {showExtras && children && <div className={styles.extras}>{children}</div>}
      </div>
    </div>,
    document.body,
  );
}
