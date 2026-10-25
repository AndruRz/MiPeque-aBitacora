/**
 * Lo que dice cada compañero cuando haces algo. Para agregar frases, suma una a la lista del evento.
 * Eventos: sighting_saved · first_sighting · sighting_published · species_set · comment_posted · mission_done · badge
 * Las frases pueden usar {dato} (por ejemplo, el nombre de la insignia o de la misión).
 */
export const REACTION_POSE = {
  sighting_saved: 'celebra',
  first_sighting: 'celebra',
  sighting_published: 'celebra',
  species_set: 'sorprendido',
  comment_posted: 'celebra',
  mission_done: 'celebra',
  badge: 'sorprendido',
};

const PHRASES = {
  zorro: {
    sighting_saved: ['¡Otro hallazgo en la libreta! Así se explora.', '¡Guardado! ¿Qué habrá detrás de la próxima curva?', '¡Buen descubrimiento! Seguimos.'],
    first_sighting: ['¡Tu primera expedición! Desde hoy ya eres explorador.'],
    sighting_published: ['¡Ya lo ve toda la comunidad! Ojalá alguien vaya a buscarlo.'],
    species_set: ['¡Tiene nombre! Un misterio menos en el mapa.'],
    comment_posted: ['¡Buen comentario! Entre todos descubrimos más.'],
    mission_done: ['¡Misión cumplida: {dato}! Eso es lo mío.'],
    badge: ['¡Nueva insignia: {dato}! Vamos por la siguiente.'],
  },
  colibri: {
    sighting_saved: ['¡Qué buen ojo! Esa foto quedó guardada.', '¡Click! Otro momento para tu bitácora.', '¡Guardado! Cada detalle cuenta.'],
    first_sighting: ['¡Tu primera foto en la bitácora! Qué buen comienzo.'],
    sighting_published: ['¡Ya está en la comunidad! Esa foto merece ser vista.'],
    species_set: ['¡Ahora sí sabemos quién posa en la foto!'],
    comment_posted: ['¡Gracias por comentar! Una mirada más ayuda.'],
    mission_done: ['¡Reto cumplido: {dato}! Qué rápida eres.'],
    badge: ['¡Nueva insignia: {dato}! Esa se la ganó tu cámara.'],
  },
  oso: {
    sighting_saved: ['Anotado. Con calma y con datos, así se aprende.', 'Guardado en la libreta. ¡Buen registro!', '¡Otro dato para la bitácora!'],
    first_sighting: ['Primera página de tu libreta. ¡Muy bien!'],
    sighting_published: ['Ahora otros pueden aprender de lo que viste. ¡Gracias!'],
    species_set: ['¡Identificado! Eso es aprender de verdad.'],
    comment_posted: ['Buen aporte. Compartir lo que sabes enseña a todos.'],
    mission_done: ['Tarea cumplida: {dato}. ¡Sigue aprendiendo!'],
    badge: ['Nueva insignia: {dato}. Se nota que estudias.'],
  },
  rana: {
    sighting_saved: ['¡Guardado! ¿Lo compartimos con todos?', '¡Qué bueno lo que viste! Cuéntaselo a la comunidad.', '¡Croac! Otro avistamiento a la bitácora.'],
    first_sighting: ['¡Tu primer avistamiento! Qué emoción, ¡bienvenido al charco!'],
    sighting_published: ['¡Ya lo vio todo el charco! ¡Qué orgullo!'],
    species_set: ['¡Ahora todos sabrán qué es! Gracias por ponerle nombre.'],
    comment_posted: ['¡Gracias por participar! Así crece la comunidad.'],
    mission_done: ['¡Lo lograste: {dato}! ¡A celebrar!'],
    badge: ['¡Nueva insignia: {dato}! ¡Croac, croac, hurra!'],
  },
  lin: {
    sighting_saved: ['¡Guardado! Qué buen avistamiento.'],
    first_sighting: ['¡Tu primer avistamiento! Así empieza la aventura.'],
    sighting_published: ['¡Ya es público! La comunidad lo verá.'],
    species_set: ['¡Identificado! Buen trabajo.'],
    comment_posted: ['¡Gracias por comentar!'],
    mission_done: ['¡Misión cumplida: {dato}!'],
    badge: ['¡Nueva insignia: {dato}!'],
  },
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Frase del compañero para un evento. Si no hay una específica, usa la de Lin. */
export function reactionText(companionId, event, data = '') {
  const list = PHRASES[companionId]?.[event] ?? PHRASES.lin[event] ?? [''];
  return pick(list).replace('{dato}', data);
}
