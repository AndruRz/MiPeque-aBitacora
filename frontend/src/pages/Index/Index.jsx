import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import BackButton from '../../components/Shared/BackButton';
import ProgressBar from '../../components/Shared/ProgressBar';
import LinMascot from '../../components/Shared/LinMascot';
import SpeechBubble from '../../components/Shared/SpeechBubble';
import { APP_NAME, MASCOT_NAME } from '../../helpers/constants';
import { useAuth } from '../../hooks/useAuth';
import styles from './Index.module.scss';

// Historia de Lin: una idea por pantalla
const STORY = [
  { pose: 'saludo', text: `¡Hola! Soy ${MASCOT_NAME}, tu guía en ${APP_NAME}.` },
  { pose: 'observa', text: 'Soy una mapache curiosa y me fijo en todos los detalles. Pero sola no alcanzo a ver todo…' },
  { pose: 'mapa', text: '¿Me ayudas a llenar mi bitácora con los seres vivos de tu zona? ¡Vamos juntos!' },
];
const LAST = STORY.length; // la pantalla final (elegir entre registrarse o iniciar sesión)

export default function Index() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { markIntroSeen } = useAuth();
  const isLast = step === LAST;

  // Al llegar al final ya vio la intro: la próxima vez entra directo al login
  useEffect(() => {
    if (isLast) markIntroSeen();
  }, [isLast, markIntroSeen]);

  const top = (
    <div className={styles.top}>
      {step > 0 ? <BackButton onClick={() => setStep((s) => s - 1)} /> : <span className={styles.spacer} />}
      <ProgressBar value={step + 1} max={LAST + 1} label="Avance de la bienvenida" />
      {isLast ? <span className={styles.skip} /> : (
        <div className={styles.skip}>
          <Button variant="ghost" block={false} onClick={() => setStep(LAST)}>
            Saltar
          </Button>
        </div>
      )}
    </div>
  );

  const footer = isLast ? (
    <>
      <Button onClick={() => navigate('/registro')}>Crear mi cuenta</Button>
      <Button variant="secondary" onClick={() => navigate('/login')}>
        Ya tengo cuenta
      </Button>
    </>
  ) : (
    <Button onClick={() => setStep((s) => s + 1)}>Continuar</Button>
  );

  return (
    <Screen footer={footer}>
      {top}
      <div className={styles.stage} key={step}>
        {isLast ? (
          <>
            <LinMascot pose="foto" size={220} />
            <h1 className={styles.title}>Empieza tu bitácora</h1>
            <p className={styles.body}>
              Crea tu cuenta para guardar tus avistamientos, o inicia sesión si ya tienes una.
            </p>
          </>
        ) : (
          <>
            <SpeechBubble>{STORY[step].text}</SpeechBubble>
            <LinMascot pose={STORY[step].pose} size={230} />
          </>
        )}
      </div>
    </Screen>
  );
}
