import { COMPANION_POSES, DEVS, LIN } from './assets';

export const HISTORIA = [
  {
    title: 'Una idea en el salón',
    text: 'Todo empezó como un proyecto universitario. Queríamos construir algo útil, y elegimos un tema que nos movía: la naturaleza que tenemos cerca y que casi nunca nos detenemos a mirar.',
    who: 'Lin, la guía',
    image: LIN.saludo,
    background: '#D7FFB8',
  },
  {
    title: 'Un cuaderno de campo en el bolsillo',
    text: 'Imaginamos una bitácora digital: ves algo interesante, lo fotografías, guardas el lugar y aprendes qué es. Para acompañarte en el camino nació Lin, nuestra guía, y con ella sus amigos.',
    who: 'Rufo, el explorador',
    image: COMPANION_POSES.zorro.idle,
    background: '#FFE9D2',
  },
  {
    title: 'Nos dimos cuenta de que podía crecer',
    text: 'Mientras lo construíamos entendimos que la idea no tenía por qué quedarse en un proyecto de clase. Podía expandirse y servirle a muchas más personas.',
    who: 'Iris, la fotógrafa',
    image: COMPANION_POSES.colibri.idle,
    background: '#DDF4FF',
  },
  {
    title: 'Una comunidad más grande',
    text: 'Hoy queremos que biólogos, apasionados por la naturaleza, profesores y estudiantes se encuentren en un mismo lugar para mirar, registrar y aprender juntos.',
    who: 'Pepa, la que avisa a todos',
    image: COMPANION_POSES.rana.idle,
    background: '#F1E3FF',
  },
];

export const PROPOSITOS = [
  {
    icon: '🌱',
    title: 'Acercar la naturaleza',
    text: 'Que cualquier persona pueda reconocer lo que vive cerca de ella, sin necesidad de ser experta.',
  },
  {
    icon: '📍',
    title: 'Registrar lo que vemos',
    text: 'Cada avistamiento con foto y lugar suma. Juntos cuentan cómo es la vida en cada zona.',
  },
  {
    icon: '🤝',
    title: 'Unir saberes',
    text: 'Que quienes saben mucho y quienes apenas empiezan aprendan unos de otros.',
  },
  {
    icon: '🎓',
    title: 'Aprender con ganas',
    text: 'Fichas claras, curiosidades y una guía simpática para que aprender dé ganas de repetir.',
  },
];

export const COMUNIDAD = [
  {
    icon: '🔬',
    title: 'Biólogos',
    text: 'Un espacio para compartir lo que saben, resolver dudas en el foro y ayudar a confirmar lo que otros encuentran.',
  },
  {
    icon: '🌿',
    title: 'Apasionados por la naturaleza',
    text: 'Para quienes salen a caminar y se preguntan qué ave canta o qué planta es esa.',
  },
  {
    icon: '🍎',
    title: 'Profesores',
    text: 'Una herramienta para sacar el aula al parque o al patio y llevar la naturaleza a la clase.',
  },
  {
    icon: '🎒',
    title: 'Estudiantes',
    text: 'Un cuaderno de campo para practicar, investigar y ver en la vida real lo que se aprende en clase.',
  },
];

export const FUTURO = [
  { icon: '🧭', text: 'Llegar a más zonas y a más especies.' },
  { icon: '🌎', text: 'Construir la comunidad junto a quienes la usan.' },
  { icon: '💬', text: 'Seguir mejorando con lo que nos cuenten los exploradores.' },
];

// Edita aquí el rol y la descripción de cada integrante.
export const TEAM = [
  {
    id: 'andre',
    name: 'Andre Rodriguez',
    animal: 'Lobo',
    role: 'Desarrollador',
    bio: 'El lobo del equipo. Siempre con su portátil abierto y listo para convertir ideas en código.',
    background: '#DDF4FF',
    image: DEVS.andre,
  },
  {
    id: 'julian',
    name: 'Julian Viafara',
    animal: 'Gatico',
    role: 'Desarrollador',
    bio: 'El gatico del equipo. Entre la tableta y el café, le da forma a las ideas.',
    background: '#D7FFB8',
    image: DEVS.julian,
  },
  {
    id: 'sergio',
    name: 'Sergio Gomez',
    animal: 'Rinoceronte',
    role: 'Desarrollador',
    bio: 'El rinoceronte del equipo. Firme, constante y con los audífonos puestos.',
    background: '#FFE9D2',
    image: DEVS.sergio,
  },
];
