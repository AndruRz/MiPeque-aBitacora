import { useIonViewWillEnter } from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import Screen from '../../components/Shared/Screen';
import SwitchRow from '../../components/Settings/SwitchRow';
import { getCompanion } from '../../helpers/companions';
import { friendlyError } from '../../helpers/general';
import { APP_NAME } from '../../helpers/constants';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import styles from './NotificationSettings.module.scss';

const BACK_PATH = '/app/perfil/ajustes';
const HOURS = [7, 9, 12, 18, 20];
const formatHour = (hour) => `${hour % 12 || 12}:00 ${hour < 12 ? 'a. m.' : 'p. m.'}`;

// Al volver de los ajustes del celular se vuelve a leer el permiso (el hook debe ir dentro de <Screen>)
function OnEnter({ onEnter }) {
  useIonViewWillEnter(onEnter);
  return null;
}

/** Configuración > Notificaciones: permiso del celular, qué avisos quieres, a qué hora y una prueba. */
export default function NotificationSettings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { prefs, prefsLoaded, permission, isNative, enablePush, refreshPermission, updatePrefs, sendTest } =
    useNotifications();
  const name = getCompanion(user?.companion)?.name ?? 'Lin';
  const [enabling, setEnabling] = useState(false);
  const [testing, setTesting] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const change = async (changes) => {
    setError('');
    setInfo('');
    const failed = await updatePrefs(changes);
    if (failed) setError(failed);
  };

  const handleEnable = async () => {
    setEnabling(true);
    setError('');
    try {
      await enablePush();
    } finally {
      setEnabling(false);
    }
  };

  const handleTest = async (delay) => {
    setTesting(String(delay));
    setError('');
    setInfo('');
    try {
      const result = await sendTest(delay);
      if (result.scheduled) {
        setInfo(`Te la enviamos en ${result.delay} segundos. Sal de la app para ver cómo llega.`);
      } else if (result.push?.sent > 0) {
        setInfo('Enviada. Revisa la parte de arriba de tu pantalla.');
      } else {
        setInfo(
          'Quedó en tu bandeja, pero este celular aún no está registrado para recibir avisos. Activa las notificaciones y vuelve a probar.'
        );
      }
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setTesting('');
    }
  };

  const showHour = prefs.daily || prefs.reminders;

  return (
    <Screen tabbed>
      <OnEnter onEnter={refreshPermission} />
      <div className={styles.top}>
        <BackButton fallback={BACK_PATH} />
      </div>
      <h1 className={styles.title}>Notificaciones</h1>

      <section className={styles.group}>
        {permission === 'granted' && <p className={styles.ok}>✓ Activadas en este celular</p>}
        {permission === 'prompt' && (
          <>
            <p className={styles.note}>Para recibir avisos, {name} necesita tu permiso.</p>
            <Button loading={enabling} onClick={handleEnable}>
              Activar notificaciones
            </Button>
          </>
        )}
        {permission === 'denied' && (
          <Banner>
            Las notificaciones están bloqueadas. Actívalas en los ajustes del celular: Aplicaciones → {APP_NAME} →
            Notificaciones.
          </Banner>
        )}
        {!isNative && (
          <p className={styles.note}>
            Los avisos solo llegan en la app instalada en el celular. Aquí puedes dejar tus preferencias guardadas.
          </p>
        )}
      </section>

      {error && <Banner>{error}</Banner>}

      <section className={styles.group}>
        <h2 className={styles.groupTitle}>Qué quiero recibir</h2>
        <SwitchRow
          label="Comentarios"
          hint="Cuando alguien comenta uno de tus avistamientos públicos."
          checked={prefs.comments}
          disabled={!prefsLoaded}
          onChange={(value) => change({ comments: value })}
        />
        <SwitchRow
          label="Avisos de la app"
          hint="Novedades importantes del equipo."
          checked={prefs.announcements}
          disabled={!prefsLoaded}
          onChange={(value) => change({ announcements: value })}
        />
        <SwitchRow
          label="Curiosidad del día"
          hint="Un dato curioso de la naturaleza cada día."
          checked={prefs.daily}
          disabled={!prefsLoaded}
          onChange={(value) => change({ daily: value })}
        />
        <SwitchRow
          label={`Recordatorio de ${name}`}
          hint="Si pasan unos días sin abrir la app, te recuerda la misión."
          checked={prefs.reminders}
          disabled={!prefsLoaded}
          onChange={(value) => change({ reminders: value })}
        />
        <SwitchRow
          label="Avistamientos sin subir"
          hint="Si sales de la app con avistamientos esperando internet."
          checked={prefs.pending}
          disabled={!prefsLoaded}
          onChange={(value) => change({ pending: value })}
        />
      </section>

      {showHour && (
        <section className={styles.group}>
          <h2 className={styles.groupTitle}>¿A qué hora?</h2>
          <div className={styles.chips} role="group" aria-label="Hora de los avisos">
            {HOURS.map((hour) => (
              <button
                key={hour}
                type="button"
                aria-pressed={prefs.hour === hour}
                className={`${styles.chip} ${prefs.hour === hour ? styles.chipOn : ''}`}
                onClick={() => change({ hour })}
              >
                {formatHour(hour)}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className={styles.group}>
        <h2 className={styles.groupTitle}>Probar</h2>
        {info && <p className={styles.ok}>{info}</p>}
        <Button variant="secondary" loading={testing === '0'} onClick={() => handleTest(0)}>
          Enviarme una notificación de prueba
        </Button>
        <Button variant="secondary" loading={testing === '10'} onClick={() => handleTest(10)}>
          Enviarla en 10 segundos
        </Button>
        <Button variant="ghost" onClick={() => navigate('/app/notificaciones')}>
          Ver mis notificaciones
        </Button>
      </section>
    </Screen>
  );
}
