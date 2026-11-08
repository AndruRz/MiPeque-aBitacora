import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import LinMascot from '../../components/Shared/LinMascot';
import TextField from '../../components/Shared/TextField';
import { friendlyError } from '../../helpers/general';
import { sendBroadcast } from '../../services/notificationService';
import styles from './Admin.module.scss';

// Pantalla provisional: aquí irá la gestión de usuarios (GET /admin/users ya existe en el backend)
export default function Admin() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');

  const handleSend = async (event) => {
    event.preventDefault();
    if (sending) return;
    if (title.trim().length < 2 || body.trim().length < 2) {
      setError('Escribe un título y un mensaje.');
      return;
    }
    if (!window.confirm('¿Enviar este aviso a todas las personas de la app?')) return;

    setSending(true);
    setError('');
    setResult('');
    try {
      const { recipients, pushed } = await sendBroadcast({ title: title.trim(), body: body.trim() });
      setResult(`Enviado a ${recipients} personas (${pushed} con aviso en el celular).`);
      setTitle('');
      setBody('');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen center footer={<Button variant="secondary" onClick={() => navigate('/app/home')}>Volver al inicio</Button>}>
      <LinMascot pose="observa" size={140} />
      <h1 className={styles.title}>Panel de administración</h1>
      <p className={styles.body}>Solo ves esto porque tu cuenta tiene rol de administrador.</p>

      <form className={styles.form} onSubmit={handleSend} noValidate>
        <h2 className={styles.formTitle}>Enviar aviso a todos</h2>
        {error && <Banner>{error}</Banner>}
        {result && <p className={styles.ok}>{result}</p>}
        <TextField label="Título" maxLength={60} value={title} onChange={setTitle} />
        <TextField label="Mensaje" multiline maxLength={200} value={body} onChange={setBody} />
        <Button type="submit" loading={sending}>
          Enviar aviso
        </Button>
      </form>
    </Screen>
  );
}
