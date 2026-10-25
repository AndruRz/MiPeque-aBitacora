import { useState } from 'react';

/** Estado de un formulario: valores, errores por campo y un "bind" para los TextField. */
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const setValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => (current[name] ? { ...current, [name]: '' } : current));
  };

  const bind = (name) => ({
    value: values[name],
    error: errors[name] || '',
    onChange: (value) => setValue(name, value),
  });

  return { values, errors, setErrors, setValue, bind };
}
