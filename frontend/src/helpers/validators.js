// Las mismas reglas que valida el backend (backend/src/validators/auth.validator.js)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value) {
  const email = value.trim();
  if (!email) return 'Escribe tu correo';
  return EMAIL_RE.test(email) ? '' : 'Ese correo no parece válido';
}

export function passwordRules(password) {
  return [
    { id: 'length', label: 'Mínimo 8 caracteres', ok: password.length >= 8 },
    { id: 'letter', label: 'Al menos una letra', ok: /[A-Za-z]/.test(password) },
    { id: 'number', label: 'Al menos un número', ok: /[0-9]/.test(password) },
  ];
}

export function validatePassword(password) {
  if (!password) return 'Escribe una contraseña';
  if (password.length > 72) return 'La contraseña es demasiado larga';
  return passwordRules(password).every((rule) => rule.ok) ? '' : 'La contraseña no cumple los requisitos';
}

export function validateConfirm(password, confirm) {
  if (!confirm) return 'Repite la contraseña';
  return password === confirm ? '' : 'Las contraseñas no coinciden';
}

export function validateName(value) {
  const name = value.trim();
  if (name.length < 2) return 'Escribe al menos 2 caracteres';
  return name.length > 50 ? 'Máximo 50 caracteres' : '';
}

export const AGE_MIN = 5;
export const AGE_MAX = 120;

export function validateAge(value) {
  const text = String(value).trim();
  if (!text) return 'Escribe tu edad';
  const age = Number(text);
  if (!Number.isInteger(age) || age < AGE_MIN || age > AGE_MAX) return `Escribe una edad entre ${AGE_MIN} y ${AGE_MAX}`;
  return '';
}
