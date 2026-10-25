import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import Banner from '../../components/Shared/Banner';
import BackButton from '../../components/Shared/BackButton';
import LinMascot from '../../components/Shared/LinMascot';
import CompanionCarousel from '../../components/Shared/CompanionCarousel';
import { COMPANIONS } from '../../helpers/companions';
import { friendlyError } from '../../helpers/general';
import { useAuth } from '../../hooks/useAuth';
import * as authService from '../../services/authService';
import styles from './Companion.module.scss';

export default function Companion() {
  const navigate = useNavigate();
  const { user, applyProfile } = useAuth();
  const [index, setIndex] = useState(Math.max(0, COMPANIONS.findIndex((c) => c.id === user?.companion)));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const current = COMPANIONS[index];

  const handleChoose = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      // Se guarda ya: si cierra la app aquí, al volver retoma en el perfil
      const profile = await authService.updateProfile({ companion: current.id });
      applyProfile(profile);
      navigate('/app/perfil-inicial', { replace: true });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      background={current.background}
      footer={
        <Button onClick={handleChoose} loading={saving}>
          Elegir a {current.name}
        </Button>
      }
    >
      <div className={styles.top}>
        <BackButton label="Volver al tutorial" onClick={() => navigate('/app/tutorial', { replace: true })} />
      </div>
      <header className={styles.header}>
        <LinMascot pose="saludo" size={72} animate="none" />
        <div>
          <h1 className={styles.title}>Elige tu compañero</h1>
          <p className={styles.body}>Te identifica en la comunidad. No cambia lo que puedes hacer en la app.</p>
        </div>
      </header>
      {error && <Banner>{error}</Banner>}
      <CompanionCarousel companions={COMPANIONS} activeIndex={index} onChange={setIndex} />
    </Screen>
  );
}
