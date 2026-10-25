import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import BackButton from '../../components/Shared/BackButton';
import ProgressBar from '../../components/Shared/ProgressBar';
import LinMascot from '../../components/Shared/LinMascot';
import { useAuth } from '../../hooks/useAuth';
import styles from './Tutorial.module.scss';

// Qué hay en la app y cómo se usa
const STEPS = [
  { pose: 'observa', title: 'Observa a tu alrededor', text: 'Fíjate en aves, plantas e insectos mientras caminas. Cualquier ser vivo cuenta.' },
  { pose: 'foto', title: 'Toma una foto', text: 'Cuando encuentres algo, fotografíalo y anota dónde y cuándo lo viste.' },
  { pose: 'mapa', title: 'Míralo en el mapa', text: 'Cada avistamiento queda guardado en el mapa para que veas por dónde has explorado.' },
  { pose: 'saludo', title: 'Comparte con la comunidad', text: 'Mira lo que otros encontraron, comenta y aprende junto a ellos.' },
];

export default function Tutorial() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { completeTutorial } = useAuth();
  const isLast = step === STEPS.length - 1;
  const current = STEPS[step];

  const finish = () => {
    completeTutorial();
    navigate('/app/companero', { replace: true });
  };

  const top = (
    <div className={styles.top}>
      <BackButton variant="close" label="Saltar el tutorial" onClick={finish} />
      <ProgressBar value={step + 1} max={STEPS.length} label="Avance del tutorial" />
    </div>
  );

  return (
    <Screen
      footer={
        <Button onClick={isLast ? finish : () => setStep((s) => s + 1)}>
          {isLast ? 'Elegir mi compañero' : 'Continuar'}
        </Button>
      }
    >
      {top}
      <div className={styles.stage} key={step}>
        <LinMascot pose={current.pose} size={220} />
        <h1 className={styles.title}>{current.title}</h1>
        <p className={styles.body}>{current.text}</p>
      </div>
    </Screen>
  );
}
