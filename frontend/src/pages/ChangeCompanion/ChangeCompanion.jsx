import { useIonRouter } from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import CompanionCarousel from '../../components/Shared/CompanionCarousel';
import LinMascot from '../../components/Shared/LinMascot';
import Screen from '../../components/Shared/Screen';
import { COMPANIONS } from '../../helpers/companions';
import { friendlyError } from '../../helpers/general';
import { useAuth } from '../../hooks/useAuth';
import * as authService from '../../services/authService';
import styles from '../Companion/Companion.module.scss';

const BACK_PATH = '/app/perfil/ajustes';

/** Cambiar de compañero desde Configuración (la primera elección se hace en el onboarding). */
export default function ChangeCompanion() {
  const navigate = useNavigate();
  const ionRouter = useIonRouter();
  const { user, applyProfile } = useAuth();
  const [index, setIndex] = useState(Math.max(0, COMPANIONS.findIndex((c) => c.id === user?.companion)));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const current = COMPANIONS[index];

  const goBack = () => (ionRouter.canGoBack() ? ionRouter.goBack() : navigate(BACK_PATH, { replace: true }));

  const handleChoose = async () => {
    if (saving) return;
    if (current.id === user?.companion) {
      goBack();
      return;
    }
    setSaving(true);
    setError('');
    try {
      applyProfile(await authService.updateProfile({ companion: current.id }));
      goBack();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      tabbed
      background={current.background}
      footer={
        <Button onClick={handleChoose} loading={saving}>
          {current.id === user?.companion ? `Seguir con ${current.name}` : `Elegir a ${current.name}`}
        </Button>
      }
    >
      <div className={styles.top}>
        <BackButton fallback={BACK_PATH} />
      </div>
      <header className={styles.header}>
        <LinMascot pose="saludo" size={72} animate="none" />
        <div>
          <h1 className={styles.title}>Cambia de compañero</h1>
          <p className={styles.body}>Tu progreso se queda igual; solo cambia quién te acompaña.</p>
        </div>
      </header>
      {error && <Banner>{error}</Banner>}
      <CompanionCarousel companions={COMPANIONS} activeIndex={index} onChange={setIndex} />
    </Screen>
  );
}
