import { useId, useState } from 'react';
import { IonIcon } from '@ionic/react';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import styles from './TextField.module.scss';

/** Campo de texto. onChange recibe el valor (string), no el evento. */
export default function TextField({
  label,
  value,
  onChange,
  type = 'text',
  error = '',
  hint = '',
  multiline = false,
  maxLength,
  ...rest
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const shared = {
    id,
    value,
    maxLength,
    className: `${styles.input} ${error ? styles.invalid : ''} ${isPassword ? styles.withToggle : ''}`,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    onChange: (event) => onChange(event.target.value),
    ...rest,
  };

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.control}>
        {multiline ? (
          <textarea rows={3} {...shared} />
        ) : (
          <input type={isPassword && visible ? 'text' : type} {...shared} />
        )}
        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <IonIcon icon={visible ? eyeOffOutline : eyeOutline} />
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {multiline && maxLength && (
        <p className={styles.counter}>
          {value.length}/{maxLength}
        </p>
      )}
    </div>
  );
}
