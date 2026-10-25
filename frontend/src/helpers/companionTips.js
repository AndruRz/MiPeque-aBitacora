/**
 * Consejos del compañero para el día a día. Cada compañero habla con su estilo
 * (Rufo descubre, Iris fotografía, Bruno aprende, Pepa comparte). Para agregar más, suma frases a su lista.
 */
const TIPS = {
  zorro: [
    'Hoy sal por un camino que no conozcas. Los mejores hallazgos están donde nunca miraste.',
    'Camina más despacio de lo normal: vas a ver el doble de lo que ves con prisa.',
    'Revisa debajo de las hojas y junto a los troncos. Ahí vive medio mundo.',
    'No hace falta ir lejos: el parque de tu cuadra también tiene secretos.',
    'Levanta la vista. Muchas aves se oyen mucho antes de verse.',
    'Si ves algo que no sabes qué es, ¡mejor! Es un descubrimiento por hacer.',
    'Después de la lluvia aparecen hongos, caracoles y ranas. Es hora de explorar.',
    'Vuelve al mismo lugar a distintas horas: de madrugada y al atardecer cambia todo.',
    'Para cuando camines: llevar agua y gorra también es parte de la expedición.',
    'Cada salida cuenta, aunque no encuentres nada: así aprendes dónde mirar.',
  ],
  colibri: [
    'Una buena foto empieza por quedarte quieto. Espera unos segundos y el animal vuelve.',
    'Busca la luz de la mañana o del atardecer: hace que los colores se vean más vivos.',
    'Toma varias fotos del mismo ser vivo: de lejos, de cerca y del lugar donde estaba.',
    'Si fotografías una planta, incluye hojas, flor y tallo. Ayuda a identificarla después.',
    'Agáchate a su altura. Las fotos a ras del suelo son las más bonitas.',
    'Con las aves, no te acerques de más: una foto buena no vale una huida.',
    'Limpia el lente del celular antes de salir. Una huella arruina la mejor foto.',
    'No uses flash con animales: los asusta y apaga los colores.',
    'Sigue con la vista el movimiento: muchas veces ves primero la sombra que al animal.',
    'Un detalle vale más que una foto lejana: patas, pico, hojas, el patrón de las alas.',
  ],
  oso: [
    'Hoy aprende el nombre de un solo ser vivo de tu barrio. Con uno basta.',
    'Anota qué hacía el animal, no solo cómo era. Esas notas son oro con el tiempo.',
    'Compara dos especies parecidas y busca en qué se diferencian.',
    'Lee la ficha de una especie antes de salir: reconocerla será más fácil.',
    'Toda planta tiene una familia; aprender las familias ordena todo lo demás.',
    'Si dudas de una identificación, no pasa nada: déjala sin identificar y vuelve después.',
    'Escucha antes de mirar: aprender cinco cantos de aves cambia tus paseos.',
    'Pregunta en el foro. Alguien en la comunidad quizá ya sabe la respuesta.',
    'Revisa tu bitácora de la semana pasada: seguro ves cosas que antes no notabas.',
    'Los nombres científicos parecen difíciles, pero cuentan historias: busca qué significa uno.',
  ],
  rana: [
    'Comparte un avistamiento hoy: alguien más puede alegrarse con lo que viste.',
    'Si ves algo raro, cuéntalo en el foro. Entre varios se resuelve más rápido.',
    'Invita a alguien a explorar contigo: se ve más cuando se mira en grupo.',
    'Comenta el avistamiento de otra persona. Un "qué bonito" también ayuda.',
    'Enseña a alguien más a identificar una especie que ya conoces.',
    'Ve a ver un descubrimiento reciente de tu zona y cuéntanos si sigue ahí.',
    'Si sabes qué animal es el de un avistamiento sin identificar, ayuda a nombrarlo.',
    'Haz público uno de tus avistamientos: la comunidad crece con lo que cada quien comparte.',
    'Cuida lo que encuentras: mira, fotografía y deja todo como estaba.',
    'Celebra los pequeños hallazgos. Un caracol también merece su momento.',
  ],
};

const FALLBACK = 'zorro';

const dayOfYear = (date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / 86400000);
};

/** El consejo de hoy para ese compañero: cambia una vez al día y rota por toda la lista. */
export function tipOfTheDay(companionId, date = new Date()) {
  const list = TIPS[companionId] ?? TIPS[FALLBACK];
  return list[dayOfYear(date) % list.length];
}
