import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import Button from '../../components/Shared/Button';
import TextField from '../../components/Shared/TextField';
import Banner from '../../components/Shared/Banner';
import BackButton from '../../components/Shared/BackButton';
import LinMascot from '../../components/Shared/LinMascot';
import CardItem from '../../components/Index/CardItem';
import { INTERESTS } from '../../helpers/constants';
import { getCompanion } from '../../helpers/companions';
import { firstName, friendlyError, mapApiFieldErrors } from '../../helpers/general';
import { validateAge, validateName } from '../../helpers/validators';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import * as authService from '../../services/authService';
import styles from './ProfileSetup.module.scss';

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { user, applyProfile } = useAuth();
  const companion = getCompanion(user?.companion);
  const { values, setValue, setErrors, bind } = useForm({
    displayName: user?.displayName || '',
    age: user?.age ? String(user.age) : '',
    bio: user?.bio || '',
  });
  const [interests, setInterests] = useState(user?.interests || []);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [savedProfile, setSavedProfile] = useState(null); // al guardar, se muestra la celebración

  // Sin compañero elegido todavía: primero esa pantalla
  if (!companion) return <Navigate to="/app/companero" replace />;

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

    setSubmitting(true);
    setFormError('');
    try {
      const profile = await authService.updateProfile({
        displayName: values.displayName.trim(),
        age: Number(values.age),
        bio: values.bio.trim(),
        interests,
        onboardingCompleted: true,
      });
      setSavedProfile(profile); // aún no se aplica al contexto: así la celebración no se corta
    } catch (error) {
      const fieldErrors = mapApiFieldErrors(error, ['displayName', 'age', 'bio']);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(friendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const goHome = () => {
    applyProfile(savedProfile);
    navigate('/app/home', { replace: true });
  };

  if (savedProfile) {
    return (
      <Screen center footer={<Button onClick={goHome}>Ir a mi bitácora</Button>}>
        <LinMascot pose="celebra" size={240} animate="pop" />
        <h1 className={styles.celebrate}>¡Todo listo!</h1>
        <p className={styles.body}>
          {firstName(savedProfile.displayName)}, tú y {companion.name} ya están listos para llenar la bitácora.
        </p>
      </Screen>
    );
  }

  return (
    <Screen background="var(--color-paper-white)">
      <div className={styles.top}>
        <BackButton label="Cambiar de compañero" onClick={() => navigate('/app/companero', { replace: true })} />
      </div>
      <header className={styles.header}>
        <div className={styles.avatar} style={{ backgroundColor: companion.background, borderColor: companion.accent }}>
          <img src={companion.image} alt={`${companion.name}, tu compañero`} width="96" height="96" />
        </div>
        <h1 className={styles.title}>Cuéntanos de ti</h1>
        <p className={styles.body}>
          {companion.name} te acompañará. Estos datos nos ayudan a personalizar tu bitácora.
        </p>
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
          Guardar y continuar
        </Button>
      </form>
    </Screen>
  );
}
