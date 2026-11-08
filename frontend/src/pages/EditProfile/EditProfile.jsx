import { useIonRouter, useIonViewDidLeave } from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import LinMascot from '../../components/Shared/LinMascot';
import Screen from '../../components/Shared/Screen';
import TextField from '../../components/Shared/TextField';
import CardItem from '../../components/Index/CardItem';
import { INTERESTS } from '../../helpers/constants';
import { friendlyError, mapApiFieldErrors } from '../../helpers/general';
import { validateAge, validateName } from '../../helpers/validators';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import * as authService from '../../services/authService';
import styles from '../ProfileSetup/ProfileSetup.module.scss';

const BACK_PATH = '/app/perfil/ajustes';

/** Ionic mantiene la pantalla montada al salir: al irse, limpia el estado para que al volver aparezca el formulario. */
function ResetOnLeave({ onLeave }) {
  useIonViewDidLeave(onLeave);
  return null;
}

const sameList = (a, b) => a.length === b.length && a.every((item) => b.includes(item));

/** Editar mi información desde Configuración: nombre, edad, sobre ti e intereses (los mismos datos del onboarding). */
export default function EditProfile() {
  const navigate = useNavigate();
  const ionRouter = useIonRouter();
  const { user, applyProfile } = useAuth();
  const { values, setValue, setErrors, bind } = useForm({
    displayName: user?.displayName || '',
    age: user?.age ? String(user.age) : '',
    bio: user?.bio || '',
  });
  const [interests, setInterests] = useState(user?.interests || []);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState(false);

  const resetScreen = () => {
    setDone(false);
    setFormError('');
    setErrors({});
    setValue('displayName', user?.displayName || '');
    setValue('age', user?.age ? String(user.age) : '');
    setValue('bio', user?.bio || '');
    setInterests(user?.interests || []);
  };

  const goBack = () => (ionRouter.canGoBack() ? ionRouter.goBack() : navigate(BACK_PATH, { replace: true }));

  const toggleInterest = (id) =>
    setInterests((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const errors = { displayName: validateName(values.displayName), age: validateAge(values.age) };
    if (errors.displayName || errors.age) {
      setErrors(errors);
      return;
    }

    // Solo se envía lo que cambió
    const changes = {};
    if (values.displayName.trim() !== (user?.displayName || '')) changes.displayName = values.displayName.trim();
    if (Number(values.age) !== user?.age) changes.age = Number(values.age);
    if (values.bio.trim() !== (user?.bio || '')) changes.bio = values.bio.trim();
    if (!sameList(interests, user?.interests || [])) changes.interests = interests;

    if (!Object.keys(changes).length) {
      goBack();
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      applyProfile(await authService.updateProfile(changes));
      setDone(true);
    } catch (error) {
      const fieldErrors = mapApiFieldErrors(error, ['displayName', 'age', 'bio']);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(friendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <Screen tabbed center footer={<Button onClick={goBack}>Volver a Configuración</Button>}>
        <ResetOnLeave onLeave={resetScreen} />
        <LinMascot pose="celebra" size={160} animate="pop" />
        <h1 className={styles.title}>¡Información actualizada!</h1>
      </Screen>
    );
  }

  return (
    <Screen tabbed>
      <ResetOnLeave onLeave={resetScreen} />
      <div className={styles.top}>
        <BackButton fallback={BACK_PATH} />
      </div>
      <header className={styles.header}>
        <h1 className={styles.title}>Mi información</h1>
        <p className={styles.body}>Cambia tus datos cuando quieras.</p>
      </header>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && <Banner>{formError}</Banner>}
        <TextField label="Nombre" name="name" autoComplete="name" autoCapitalize="words" {...bind('displayName')} />
        <TextField
          label="Edad"
          name="age"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Ej. 25"
          maxLength={3}
          {...bind('age')}
          onChange={(value) => setValue('age', value.replace(/\D/g, ''))}
        />
        <TextField
          label="Sobre ti (opcional)"
          multiline
          maxLength={300}
          placeholder="Cuéntanos algo de ti"
          {...bind('bio')}
        />

        <fieldset className={styles.group}>
          <legend className={styles.legend}>¿Qué te gusta observar? (opcional)</legend>
          <div className={styles.grid}>
            {INTERESTS.map((item) => (
              <CardItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                selected={interests.includes(item.id)}
                onClick={() => toggleInterest(item.id)}
              />
            ))}
          </div>
        </fieldset>

        <Button type="submit" loading={submitting}>
          Guardar cambios
        </Button>
      </form>
    </Screen>
  );
}
