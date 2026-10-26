import { useNavigate } from 'react-router-dom';
import ProgressCard from '../../components/Companion/ProgressCard';
import { settingsOutline } from 'ionicons/icons';
import SettingsRow from '../../components/Settings/SettingsRow';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import { getCompanion } from '../../helpers/companions';
import { useAuth } from '../../hooks/useAuth';
import { useProgress } from '../../hooks/useProgress';
import styles from './Profile.module.scss';

export default function Profile() {
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const companion = getCompanion(user?.companion);
  const progress = useProgress(user);

  return (
    <Screen
      tabbed
      footer={
        <>
          {isAdmin && (
            <Button variant="secondary" onClick={() => navigate('/admin')}>
              Panel de administración
            </Button>
          )}
          <Button variant="ghost" onClick={() => logout()}>
            Cerrar sesión
          </Button>
        </>
      }
    >
      <header className={styles.header}>
        {companion && (
          <div className={styles.avatar} style={{ backgroundColor: companion.background, borderColor: companion.accent }}>
            <img src={companion.image} alt={`${companion.name}, tu compañero`} width="120" height="120" />
          </div>
        )}
        <h1 className={styles.name}>{user?.displayName}</h1>
        {companion && (
          <p className={styles.tag}>
            Con {companion.name}, {companion.species.toLowerCase()} · {companion.trait}
          </p>
        )}
      </header>

      <ProgressCard progress={progress} companionId={user?.companion} />

      <div className={styles.settings}>
        <SettingsRow
          icon={settingsOutline}
          label="Configuración"
          hint="Voz, compañero, contraseña e información"
          onClick={() => navigate('/app/perfil/ajustes')}
        />
      </div>

      <dl className={styles.list}>
        {user?.age ? (
          <div className={styles.row}>
            <dt>Edad</dt>
            <dd>{user.age} años</dd>
          </div>
        ) : null}
        <div className={styles.row}>
          <dt>Correo</dt>
          <dd>{user?.email}</dd>
        </div>
        {user?.bio ? (
          <div className={styles.row}>
            <dt>Sobre ti</dt>
            <dd>{user.bio}</dd>
          </div>
        ) : null}
      </dl>
    </Screen>
  );
}
