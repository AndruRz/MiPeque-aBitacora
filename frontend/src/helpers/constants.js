// Nombre provisional: cámbialo aquí y se actualiza en toda la app
export const APP_NAME = 'Mi Pequeña Bitácora';
export const MASCOT_NAME = 'Lin';

export const STORAGE_KEYS = {
  tokens: 'bitacora.tokens',
  profile: 'bitacora.profile',
  zone: 'bitacora.zone',
  introSeen: 'bitacora.introSeen',
  tutorialDone: (uid) => `bitacora.tutorialDone.${uid}`,
};

export const INTERESTS = [
  { id: 'aves', label: 'Aves', icon: '🐦' },
  { id: 'plantas', label: 'Plantas', icon: '🌿' },
  { id: 'insectos', label: 'Insectos', icon: '🐛' },
  { id: 'mamiferos', label: 'Mamíferos', icon: '🦊' },
  { id: 'reptiles', label: 'Reptiles y anfibios', icon: '🦎' },
  { id: 'peces', label: 'Peces', icon: '🐟' },
  { id: 'hongos', label: 'Hongos', icon: '🍄' },
];
