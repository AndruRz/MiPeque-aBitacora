import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIonRouter } from '@ionic/react';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import TextField from '../../components/Shared/TextField';
import Banner from '../../components/Shared/Banner';
import BackButton from '../../components/Shared/BackButton';
import LinMascot from '../../components/Shared/LinMascot';
import { friendlyError } from '../../helpers/general';
import { validateEmail } from '../../helpers/validators';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import styles from './Login.module.scss';

export default function Login() {
  const navigate = useNavigate();
  const ionRouter = useIonRouter();
  const { login } = useAuth();
  const { values, setErrors, bind } = useForm({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const errors = {
      email: validateEmail(values.email),
      password: values.password ? '' : 'Escribe tu contraseña',
    };
    if (errors.email || errors.password) {
      setErrors(errors);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const path = await login({ email: values.email.trim(), password: values.password });
      ionRouter.push(path, 'root', 'replace');
    } catch (error) {
      setFormError(friendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <div className={styles.top}>
        <BackButton fallback="/bienvenida" />
      </div>
      <header className={styles.header}>
        <LinMascot pose="saludo" size={120} />
        <h1 className={styles.title}>Inicia sesión</h1>
      </header>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && <Banner>{formError}</Banner>}
        <TextField
          label="Correo"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          placeholder="tucorreo@ejemplo.com"
          {...bind('email')}
        />
        <TextField
          label="Contraseña"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Tu contraseña"
          {...bind('password')}
        />
        <Button type="submit" loading={submitting}>
          Iniciar sesión
        </Button>
      </form>

      <p className={styles.switch}>
        ¿No tienes cuenta?{' '}
        <button type="button" className={styles.link} onClick={() => navigate('/registro', { replace: true })}>
          Regístrate
        </button>
      </p>
    </Screen>
  );
}