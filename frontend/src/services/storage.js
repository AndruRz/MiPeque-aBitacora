import { Preferences } from '@capacitor/preferences';

// En el celular usa el almacenamiento nativo; en el navegador cae en localStorage.
export async function getItem(key) {
  try {
    const { value } = await Preferences.get({ key });
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export async function setItem(key, value) {
  try {
    await Preferences.set({ key, value: JSON.stringify(value) });
  } catch {
    // sin almacenamiento disponible: la sesión simplemente no sobrevive al cierre
  }
}

export async function removeItem(key) {
  try {
    await Preferences.remove({ key });
  } catch {
    // nada que borrar
  }
}
