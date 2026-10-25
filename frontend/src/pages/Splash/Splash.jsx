import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import LinMascot from '../../components/Shared/LinMascot';
import { APP_NAME } from '../../helpers/constants';
import { useAuth } from '../../hooks/useAuth';
import styles from './Splash.module.scss';

const MIN_VISIBLE_MS = 2400; // para que se alcance a ver la animación de Lin

export default function Splash() {
  const { status, entryPath } = useAuth();
  const navigate = useNavigate();
  const [timeUp, setTimeUp] = useState(false);
  const navigated = useRef(false); // Ionic deja el Splash montado debajo: debe decidir una sola vez

  useEffect(() => {
    const timer = setTimeout(() => setTimeUp(true), MIN_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  // Cuando terminó la animación Y ya se sabe si hay sesión, va a donde corresponde
  useEffect(() => {
    if (navigated.current || !timeUp || status === 'loading' || !entryPath) return;
    navigated.current = true;
    navigate(entryPath, { replace: true });
  }, [timeUp, status, entryPath, navigate]);

  return (
    <Screen center>
      <LinMascot pose="saludo" size={240} animate="drop" />
      <h1 className={styles.title}>{APP_NAME}</h1>
      <div className={styles.dots} role="status" aria-label="Cargando">
        <span />
        <span />
        <span />
      </div>
    </Screen>
  );
}
