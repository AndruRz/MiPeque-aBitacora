import {
  documentTextOutline,
  informationCircleOutline,
  lockClosedOutline,
  notificationsOutline,
  pawOutline,
  peopleOutline,
  personOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import VoiceToggle from '../../components/Companion/VoiceToggle';
import BackButton from '../../components/Shared/BackButton';
import Screen from '../../components/Shared/Screen';
import SettingsRow from '../../components/Settings/SettingsRow';
import { getCompanion } from '../../helpers/companions';
import { UNIVERSITY_LINE } from '../../helpers/infoPages';
import { useAuth } from '../../hooks/useAuth';
import styles from './Settings.module.scss';

const BASE = '/app/perfil/ajustes';

function Group({ title, children }) {
  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>{title}</h2>
      {children}
    </section>
  );
}

/** Configuración: voz y compañero, cuenta e información de la app. Se entra desde Perfil. */
export default function Settings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const companion = getCompanion(user?.companion);
  const go = (path) => () => navigate(`${BASE}/${path}`);

  return (
    <Screen tabbed>
      <div className={styles.top}>
        <BackButton fallback="/app/perfil" />
      </div>

      <h1 className={styles.title}>Configuración</h1>
      <p className={styles.badge}>🎓 {UNIVERSITY_LINE}</p>

      <Group title="Tu compañero">
        <SettingsRow
          icon={pawOutline}
          label="Cambiar compañero"
          hint={companion ? `Ahora: ${companion.name}` : 'Elige uno'}
          onClick={go('companero')}
        />
        <VoiceToggle companionId={user?.companion} />
      </Group>

      <Group title="Cuenta">
        <SettingsRow
          icon={personOutline}
          label="Editar mi información"
          hint="Nombre, edad, gustos"
          onClick={go('perfil')}
        />
        <SettingsRow
          icon={notificationsOutline}
          label="Notificaciones"
          hint="Avisos, recordatorios y horario"
          onClick={go('notificaciones')}
        />
        <SettingsRow icon={lockClosedOutline} label="Cambiar contraseña" onClick={go('contrasena')} />
      </Group>

      <Group title="Información">
        <SettingsRow icon={documentTextOutline} label="Política y condiciones" onClick={go('info/politica')} />
        <SettingsRow
          icon={shieldCheckmarkOutline}
          label="Cómo se guarda tu información"
          hint="Qué datos usamos y dónde viven"
          onClick={go('info/datos')}
        />
        <SettingsRow icon={informationCircleOutline} label="Acerca de la aplicación" onClick={go('info/acerca')} />
        <SettingsRow icon={peopleOutline} label="Acerca de los desarrolladores" onClick={go('info/desarrolladores')} />
      </Group>
    </Screen>
  );
}
