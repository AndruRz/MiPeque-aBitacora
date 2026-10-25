import { useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import LinMascot from '../../components/Shared/LinMascot';
import styles from './Admin.module.scss';

// Pantalla provisional: aquí irá la gestión de usuarios (GET /admin/users ya existe en el backend)
export default function Admin() {
  const navigate = useNavigate();

  return (
    <Screen center footer={<Button variant="secondary" onClick={() => navigate('/app/home')}>Volver al inicio</Button>}>
      <LinMascot pose="observa" size={200} />
      <h1 className={styles.title}>Panel de administración</h1>
      <p className={styles.body}>Solo ves esto porque tu cuenta tiene rol de administrador.</p>
    </Screen>
  );
}
