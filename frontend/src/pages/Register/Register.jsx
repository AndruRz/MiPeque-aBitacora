import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIonRouter } from '@ionic/react';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import TextField from '../../components/Shared/TextField';
import Banner from '../../components/Shared/Banner';
import BackButton from '../../components/Shared/BackButton';
import LinMascot from '../../components/Shared/LinMascot';
import PasswordChecklist from '../../components/Shared/PasswordChecklist';
import { friendlyError, mapApiFieldErrors } from '../../helpers/general';
import { validateConfirm, validateEmail, validateName, validatePassword } from '../../helpers/validators';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import styles from './Register.module.scss';

const FIELDS = ['displayName', 'email', 'password'];

export default function Register() {
  const navigate = useNavigate();
  const ionRouter = useIonRouter();
  const { register } = useAuth();
  const { values, setErrors, bind } = useForm({ displayName: '', email: '', password: '', confirm: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const errors = {
      displayName: validateName(values.displayName),
      email: validateEmail(values.email),
      password: validatePassword(values.password),
      confirm: validateConfirm(values.password, values.confirm),
    };
    if (Object.values(errors).some(Boolean)) {
      setErrors(errors);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const path = await register({
        displayName: values.displayName.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      ionRouter.push(path, 'root', 'replace'); // → tutorial paso a paso
    } catch (error) {
      const fieldErrors = mapApiFieldErrors(error, FIELDS);
      if (error.status === 409) fieldErrors.email = error.message; // correo ya registrado
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(friendlyError(error));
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
        <LinMascot pose="saludo" size={110} />
        <h1 className={styles.title}>Crea tu cuenta</h1>
      </header>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && <Banner>{formError}</Banner>}
        <TextField
          label="Nombre"
          name="name"
          autoComplete="name"
          autoCapitalize="words"
          placeholder="¿Cómo te llamamos?"
          {...bind('displayName')}
        />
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
          name="new-password"
          autoComplete="new-password"
          placeholder="Crea una contraseña"
          {...bind('password')}
        />
        <PasswordChecklist password={values.password} />
        <TextField
          label="Repite la contraseña"
          type="password"
          name="confirm-password"
          autoComplete="new-password"
          placeholder="Escríbela otra vez"
          {...bind('confirm')}
        />
        <Button type="submit" loading={submitting}>
          Crear cuenta
        </Button>
      </form>

      <p className={styles.switch}>
        ¿Ya tienes cuenta?{' '}
        <button type="button" className={styles.link} onClick={() => navigate('/login', { replace: true })}>
          Inicia sesión
        </button>
      </p>
    </Screen>
  );
}