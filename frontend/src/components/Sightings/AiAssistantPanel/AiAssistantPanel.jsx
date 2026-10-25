import { useCallback, useEffect, useState } from 'react';
import { aiMessageFor, AI_OFFLINE_TEXT, AI_OK_TEXT, AI_PICKED_TEXT, AI_RESULT } from '../../../helpers/aiMessages';
import { getCompanion } from '../../../helpers/companions';
import { useAiPrivacyNotice } from '../../../hooks/useAiPrivacyNotice';
import { useAiSuggestion } from '../../../hooks/useAiSuggestion';
import { useAuth } from '../../../hooks/useAuth';
import { useOnline } from '../../../hooks/useOnline';
import { useRevealDelay } from '../../../hooks/useRevealDelay';
import { unlockVoice } from '../../../services/voice';
import Button from '../../Shared/Button';
import AiPrivacyNotice from '../AiPrivacyNotice/AiPrivacyNotice';
import AiSuggestionList from '../AiSuggestionList/AiSuggestionList';
import CompanionStage from '../CompanionStage/CompanionStage';
import styles from './AiAssistantPanel.module.scss';

const KEEP_FIXED_TEXT = [AI_RESULT.QUOTA, AI_RESULT.UNAVAILABLE, AI_RESULT.RATE_LIMITED, AI_RESULT.DISABLED];

/** Pausa de sorpresa entre "ya lo tengo" y el momento en que empieza a hablar */
const REVEAL_MS = 900;
/** Cuánto se queda celebrando antes de volver al formulario */
const PICKED_MS = 1700;

export default function AiAssistantPanel({ fetchSuggestion, onAccept, onPickManual, enabled = true, disabledText = '' }) {
  const { user } = useAuth();
  const online = useOnline();
  const privacy = useAiPrivacyNotice();
  const companionId = user?.companion ?? 'lin';
  const companionName = getCompanion(companionId)?.name ?? 'Lin';
  const suggestion = useAiSuggestion(() => fetchSuggestion({ companion: companionId }));
  const { dismiss } = suggestion;
  const [askingConsent, setAskingConsent] = useState(false);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(null);

  const done = suggestion.phase === 'done';
  const hasItems = suggestion.items.length > 0;
  const revealed = useRevealDelay(done ? suggestion.runId : null, REVEAL_MS);

  useEffect(() => {
    if (!picked) return undefined;
    const timer = setTimeout(() => {
      setPicked(null);
      setOpen(false);
      dismiss();
    }, PICKED_MS);
    return () => clearTimeout(timer);
  }, [picked, dismiss]);

  const ask = () => {
    unlockVoice(); // dentro del toque, para que la voz pueda sonar cuando llegue la respuesta
    setOpen(true);
    suggestion.ask();
  };

  const start = () => {
    if (!privacy.accepted) {
      setAskingConsent(true);
      return;
    }
    ask();
  };

  const accept = () => {
    privacy.accept();
    setAskingConsent(false);
    ask();
  };

  // Cerrar sin elegir: si había opciones se pueden volver a ver; si no, se descarta
  const close = useCallback(() => {
    setOpen(false);
    if (!hasItems) dismiss();
  }, [hasItems, dismiss]);

  const pick = (item) => {
    onAccept(item);
    setPicked(item);
  };

  const pickManual = () => {
    close();
    onPickManual?.();
  };

  if (!privacy.loaded) return null;

  if (askingConsent && !privacy.accepted) {
    return <AiPrivacyNotice onAccept={accept} onCancel={() => setAskingConsent(false)} />;
  }

  const isOk = suggestion.status === AI_RESULT.OK;
  const fixed = suggestion.status && !isOk ? aiMessageFor(suggestion.status) : null;
  const failedStatus = done && !isOk;

  let text = null;
  let pose = 'piensa';
  if (picked) {
    text = AI_PICKED_TEXT;
    pose = 'celebra';
  } else if (done && isOk) {
    text = suggestion.note ?? AI_OK_TEXT;
    pose = 'sorprendido';
  } else if (done && fixed) {
    text = !suggestion.note || KEEP_FIXED_TEXT.includes(suggestion.status) ? fixed.text : suggestion.note;
    pose = fixed.pose;
  }

  return (
    <div className={styles.box}>
      <Button
        variant="secondary"
        loading={suggestion.loading}
        disabled={!online || !enabled}
        onClick={
          hasItems
            ? () => {
                unlockVoice();
                setOpen(true);
              }
            : start
        }
      >
        {hasItems ? `Ver lo que dijo ${companionName}` : `Preguntarle a ${companionName}`}
      </Button>
      {!online && <p className={styles.note}>{AI_OFFLINE_TEXT}</p>}
      {online && !enabled && disabledText && <p className={styles.note}>{disabledText}</p>}

      {open && (
        <CompanionStage
          companionId={companionId}
          companionName={companionName}
          thinking={!picked && !done}
          text={text}
          restPose={pose}
          revealed={Boolean(picked) || revealed}
          onClose={close}
        >
          {!picked && (
            <>
              {hasItems && <AiSuggestionList items={suggestion.items} onAccept={pick} />}
              {failedStatus && fixed?.retry && (
                <Button variant="secondary" disabled={!online} onClick={suggestion.ask}>
                  Reintentar
                </Button>
              )}
              {failedStatus && <Button onClick={pickManual}>Elegir la especie yo</Button>}
              {failedStatus && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setOpen(false);
                    dismiss();
                  }}
                >
                  Dejarlo sin especie
                </Button>
              )}
              {hasItems && (
                <Button variant="ghost" onClick={close}>
                  Ahora no
                </Button>
              )}
            </>
          )}
        </CompanionStage>
      )}
    </div>
  );
}
