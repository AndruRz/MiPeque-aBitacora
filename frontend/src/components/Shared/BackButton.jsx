import { IonIcon, useIonRouter } from '@ionic/react';
import { arrowBack, close } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import styles from './BackButton.module.scss';

/**
 * Botón redondo de la esquina superior.
 * Sin onClick vuelve a la pantalla anterior (o a `fallback` si no hay historial).
 * variant: 'back' (flecha) | 'close' (X)
 */
export default function BackButton({ onClick, fallback = '/bienvenida', variant = 'back', label }) {
  const ionRouter = useIonRouter();
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) return onClick();
    if (ionRouter.canGoBack()) return ionRouter.goBack();
    return navigate(fallback, { replace: true });
  };

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={handleClick}
      aria-label={label || (variant === 'close' ? 'Cerrar' : 'Volver')}
    >
      <IonIcon icon={variant === 'close' ? close : arrowBack} />
    </button>
  );
}
