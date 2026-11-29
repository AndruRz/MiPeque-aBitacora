import { LIN } from './assets';

export const INTERESTS = [
  { id: 'aves', label: 'Aves', icon: '🐦' },
  { id: 'plantas', label: 'Plantas', icon: '🌿' },
  { id: 'insectos', label: 'Insectos', icon: '🐛' },
  { id: 'mamiferos', label: 'Mamíferos', icon: '🦊' },
  { id: 'reptiles', label: 'Reptiles y anfibios', icon: '🦎' },
  { id: 'peces', label: 'Peces', icon: '🐟' },
  { id: 'hongos', label: 'Hongos', icon: '🍄' },
];

export const STEPS = [
  {
    title: 'Sal a explorar',
    text: 'Elige tu zona y mira qué especies viven cerca de ti. Lin te marca el camino en el mapa.',
    image: LIN.mapa,
    alt: 'Lin sostiene un mapa y una brújula',
  },
  {
    title: 'Registra lo que ves',
    text: 'Toma una foto, elige la especie y guarda el lugar. Tu hallazgo queda anotado en tu bitácora.',
    image: LIN.foto,
    alt: 'Lin toma una foto con su celular',
  },
  {
    title: 'Aprende y comparte',
    text: 'Lee la ficha de la especie, escucha su sonido y cuéntaselo a la comunidad en el foro.',
    image: LIN.celebra,
    alt: 'Lin celebra con confeti',
  },
];

export const FEATURES = [
  {
    icon: '🔎',
    title: 'Fichas de especies',
    text: 'Fotos, sonidos, videos, mapa de distribución y estado de conservación.',
  },
  {
    icon: '📍',
    title: 'Avistamientos',
    text: 'Guarda foto, especie y lugar. Tú decides quién puede verlo.',
  },
  {
    icon: '💬',
    title: 'Foro de exploradores',
    text: 'Pregunta, comenta y comparte tus hallazgos con otras personas.',
  },
  {
    icon: '💡',
    title: 'Curiosidades y consejos',
    text: 'Datos curiosos y recomendaciones de tus compañeros para tu próxima salida.',
  },
  {
    icon: '✨',
    title: 'Ayuda para identificar',
    text: 'Recibe sugerencias sobre lo que viste y confirma tú la respuesta.',
  },
];
