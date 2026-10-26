import { useIonRouter } from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import LinMascot from '../../components/Shared/LinMascot';
import PasswordChecklist from '../../components/Shared/PasswordChecklist';
import Screen from '../../components/Shared/Screen';
import TextField from '../../components/Shared/TextField';
import { friendlyError, mapApiFieldErrors } from '../../helpers/general';
import { validateConfirm, validatePassword } from '../../helpers/validators';
import { useForm } from '../../hooks/useForm';
import * as authService from '../../services/authService';
import styles from './ChangePassword.module.scss';

const BACK_PATH = '/app/perfil/ajustes';
const FIELDS = ['currentPassword', 'newPassword'];

/** Cambiar contraseña: pide la actual, valida la nueva con las mismas reglas del registro. */
export default function ChangePassword() {
  const navigate = useNavigate();
  const ionRouter = useIonRouter();
  const { values, setErrors, bind } = useForm({ currentPassword: '', newPassword: '', confirm: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState(false);

  const goBack = () => (ionRouter.canGoBack() ? ionRouter.goBack() : navigate(BACK_PATH, { replace: true }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const errors = {
      currentPassword: values.currentPassword ? '' : 'Escribe tu contraseña actual',
      newPassword: validatePassword(values.newPassword),
      confirm: validateConfirm(values.newPassword, values.confirm),
    };
    if (!errors.newPassword && values.newPassword === values.currentPassword) {
      errors.newPassword = 'La nueva contraseña debe ser distinta a la actual';
    }
    if (Object.values(errors).some(Boolean)) {
      setErrors(errors);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await authService.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      setDone(true);
    } catch (error) {
      const fieldErrors = mapApiFieldErrors(error, FIELDS);
      if (error.code === 'WRONG_PASSWORD') fieldErrors.currentPassword = error.message;
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(friendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <Screen tabbed center footer={<Button onClick={goBack}>Volver a Configuración</Button>}>
        <LinMascot pose="celebra" size={160} animate="pop" />
        <h1 className={styles.title}>¡Contraseña actualizada!</h1>
        <p className={styles.note}>Cerramos tu sesión en los demás dispositivos. En este sigues con la sesión abierta.</p>
      </Screen>
    );
  }

  return (
    <Screen tabbed>
      <div className={styles.top}>
        <BackButton fallback={BACK_PATH} />
      </div>
      <h1 className={styles.title}>Cambiar contraseña</h1>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && <Banner>{formError}</Banner>}
        <TextField
          label="Contraseña actual"
          type="password"
          name="current-password"
          autoComplete="current-password"
          {...bind('currentPassword')}
        />
        <TextField
          label="Contraseña nueva"
          type="password"
          name="new-password"
          autoComplete="new-password"
          {...bind('newPassword')}
        />
        <PasswordChecklist password={values.newPassword} />
        <TextField
          label="Repite la contraseña nueva"
          type="password"
          name="confirm-password"
          autoComplete="new-password"
          {...bind('confirm')}
        />
        <Button type="submit" loading={submitting}>
          Guardar contraseña
        </Button>
      </form>
    </Screen>
  );
}
