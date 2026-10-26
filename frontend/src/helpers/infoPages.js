/**
 * Textos de Configuración → Información. Se escriben aquí para poder corregirlos sin tocar las pantallas.
 * Cada página es una lista de bloques:
 *   { type: 'highlight', text }                       cuadro destacado
 *   { type: 'section', heading, paragraphs?, bullets? }
 *   { type: 'people', people: [{ name, role? }] }
 */
export const PROJECT_NAME = 'Mi Pequeña Bitácora';
export const UNIVERSITY_LINE = 'Proyecto universitario · Plataformas Móviles · UAO, Cali (Colombia)';

// Correo para pedir ayuda o el borrado de datos. Si lo dejas vacío, esa línea no se muestra.
export const CONTACT_EMAIL = '';

export const DEVELOPERS = [{ name: 'Andre Rodriguez' }, { name: 'Julian Viafara' }, { name: 'Sergio Gómez Quiñones' }];

const contactLine = CONTACT_EMAIL ? [`Escríbenos a ${CONTACT_EMAIL}.`] : [];

export const INFO_PAGES = {
  politica: {
    title: 'Política y condiciones',
    blocks: [
      {
        type: 'highlight',
        text: `${PROJECT_NAME} es un proyecto universitario, hecho con fines académicos. No es un servicio comercial.`,
      },
      {
        type: 'section',
        heading: 'Qué es este servicio',
        paragraphs: [
          `${PROJECT_NAME} fue creada por estudiantes para el curso de Plataformas Móviles de la Universidad Autónoma de Occidente (UAO), en Cali. Se ofrece tal cual, sin garantías: puede tener errores, cambiar o dejar de funcionar sin aviso, y los datos de prueba podrían borrarse cuando termine el proyecto.`,
        ],
      },
      {
        type: 'section',
        heading: 'Tu cuenta',
        bullets: [
          'Usa un correo que sea tuyo y guarda bien tu contraseña.',
          'Eres responsable de lo que se haga con tu cuenta.',
          'Si eres menor de edad, usa la app con el permiso de una persona adulta.',
        ],
      },
      {
        type: 'section',
        heading: 'Lo que publicas',
        bullets: [
          'Tus fotos, notas y comentarios son tuyos. Al publicarlos permites que otras personas de la app los vean, según la visibilidad que elegiste.',
          'No publiques contenido ofensivo, ilegal o que no sea tuyo, ni fotos donde se reconozca a otras personas sin su permiso.',
          'El equipo puede ocultar contenido y bloquear cuentas que no cumplan estas reglas.',
        ],
      },
      {
        type: 'section',
        heading: 'Cuida tu ubicación',
        paragraphs: [
          'Un avistamiento público muestra el lugar donde lo registraste. Si estás cerca de tu casa o de un sitio privado, déjalo en privado. En las especies protegidas, la ubicación exacta se difumina para las demás personas.',
        ],
      },
      {
        type: 'section',
        heading: 'Sugerencias de la IA',
        paragraphs: [
          'Las identificaciones con IA son sugerencias y pueden estar equivocadas. No las uses para decidir si algo se puede comer, tocar o acercarse (hongos, plantas, serpientes, etc.).',
        ],
      },
      {
        type: 'section',
        heading: 'Tu privacidad',
        paragraphs: [
          'En «Cómo se guarda tu información» te explicamos qué datos usamos, dónde viven y con quién se comparten.',
        ],
      },
      {
        type: 'section',
        heading: 'Cambios',
        paragraphs: ['Podemos actualizar estas condiciones. Última actualización: octubre de 2026.', ...contactLine],
      },
    ],
  },

  datos: {
    title: 'Cómo se guarda tu información',
    blocks: [
      {
        type: 'highlight',
        text: 'Guardamos lo necesario para que la app funcione. No usamos tus datos para publicidad ni los vendemos.',
      },
      {
        type: 'section',
        heading: 'Tu cuenta',
        paragraphs: [
          'Nombre, correo y contraseña. La contraseña la gestiona Firebase Authentication (Google): nosotros nunca la guardamos.',
        ],
      },
      {
        type: 'section',
        heading: 'Tu perfil',
        paragraphs: [
          'Edad, «sobre ti», intereses, compañero elegido y un contador de avistamientos y comentarios. Se guardan en Firestore (Google Cloud).',
        ],
      },
      {
        type: 'section',
        heading: 'Tus avistamientos',
        bullets: [
          'Foto, fecha, notas, especie y ubicación (la del GPS o el punto que elijas en el mapa).',
          'Primero se guardan en tu celular, por eso funcionan sin internet. Después se sincronizan con el servidor.',
          'Las fotos viven en Cloudinary y el resto de los datos en Firestore.',
          'Privado: solo tú lo ves. Público: otras personas ven la foto, la especie, tus notas y el lugar (difuminado si la especie está protegida).',
        ],
      },
      {
        type: 'section',
        heading: 'Tus comentarios',
        paragraphs: ['Lo que escribes en los foros se guarda con tu nombre y tu compañero, y lo ve quien entre a ese foro.'],
      },
      {
        type: 'section',
        heading: 'Solo en tu celular',
        bullets: [
          'Tu sesión, para no iniciar sesión cada vez.',
          'Tu progreso: misiones, insignias y rachas.',
          'Tus preferencias, como la voz del compañero.',
          'La bitácora sin conexión (fotos y avistamientos).',
        ],
      },
      {
        type: 'section',
        heading: 'Con quién se comparte',
        bullets: [
          'Google (Gemini): solo si tocas «Preguntarle a…». Se envía esa foto, reducida y sin ubicación ni datos tuyos. En el plan gratuito, Google puede usarla para mejorar sus modelos.',
          'OpenStreetMap: los mapas se descargan de sus servidores, que reciben la zona que estás viendo y tu dirección IP.',
          'iNaturalist, Wikipedia, Wikimedia Commons y Xeno-canto: de ahí sale la información, las fotos y los sonidos de las especies. Esas consultas las hace nuestro servidor, sin enviar tus datos.',
          'Firebase (Google Cloud) y Cloudinary: donde se alojan tus datos y tus fotos.',
        ],
      },
      {
        type: 'section',
        heading: 'La voz del compañero',
        paragraphs: ['La genera tu celular con su propia voz. La app no envía ese texto a ningún servicio.'],
      },
      {
        type: 'section',
        heading: 'Tu control',
        paragraphs: [
          'Puedes pasar un avistamiento a privado o borrarlo, cambiar tu contraseña y apagar la voz desde la app. Para borrar tu cuenta y tus datos, pídelo al equipo del proyecto.',
          ...contactLine,
        ],
      },
    ],
  },

  acerca: {
    title: 'Acerca de la aplicación',
    blocks: [
      { type: 'highlight', text: UNIVERSITY_LINE },
      {
        type: 'section',
        heading: `¿Qué es ${PROJECT_NAME}?`,
        paragraphs: [
          'Una bitácora para registrar los seres vivos que encuentras: tomas una foto, la app guarda dónde y cuándo la viste, y puedes identificar la especie, verla en el mapa y compartirla con la comunidad.',
        ],
      },
      {
        type: 'section',
        heading: 'Qué puedes hacer',
        bullets: [
          'Registrar avistamientos con foto y ubicación, incluso sin internet.',
          'Pedirle ayuda a tu compañero (IA) para identificar la especie.',
          'Explorar el catálogo de especies y verlas en el mapa.',
          'Compartir y comentar en los foros.',
          'Completar misiones y ganar insignias.',
        ],
      },
      {
        type: 'section',
        heading: 'Tus compañeros',
        paragraphs: ['Rufo, Iris, Bruno y Pepa te acompañan y reaccionan a lo que haces. Lin, la mapache, es la guía de la app.'],
      },
      {
        type: 'section',
        heading: 'Hecha con',
        paragraphs: [
          'React, Ionic y Capacitor en el celular; Node.js y Express en el servidor; Firebase y Cloudinary para los datos y las fotos; Gemini para las sugerencias de la IA.',
        ],
      },
      {
        type: 'section',
        heading: 'Créditos de datos',
        paragraphs: [
          'Información de especies: iNaturalist, Wikipedia y Wikimedia Commons. Sonidos: Xeno-canto. Mapas: © colaboradores de OpenStreetMap.',
        ],
      },
      {
        type: 'section',
        heading: 'Un aviso',
        paragraphs: ['Es una app académica: úsala como apoyo para aprender, no como fuente científica.'],
      },
    ],
  },

  desarrolladores: {
    title: 'Acerca de los desarrolladores',
    blocks: [
      { type: 'highlight', text: UNIVERSITY_LINE },
      {
        type: 'section',
        heading: 'El equipo',
        paragraphs: [`${PROJECT_NAME} es el proyecto final del curso de Plataformas Móviles, hecho en equipo por:`],
      },
      { type: 'people', people: DEVELOPERS },
      {
        type: 'section',
        heading: 'Gracias',
        paragraphs: ['A quienes probaron la app y nos ayudaron a mejorarla.'],
      },
    ],
  },
};
