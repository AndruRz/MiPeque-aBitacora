import { COMPANION_IMAGES } from '../assets/companions';
import { LIN_POSES } from '../assets/lin';

/**
 * Poses de los personajes. Para agregar una, solo suelta el archivo en src/assets/companions/poses/
 * con el nombre  <personaje>-<pose>.webp  (o .png), por ejemplo  rufo-celebra.webp  o  lin-piensa.webp.
 * Si una pose no existe todavía, se usa la imagen base: nada se rompe mientras las generas.
 *
 * Personajes: lin · rufo · iris · bruno · pepa
 * Poses: celebra · piensa · triste · sorprendido · habla_cerrada · habla_abierta · accion
 *   (accion = la pose propia: explora / fotografia / anota / anuncia)
 */
const FILES = import.meta.glob('../assets/companions/poses/*.{webp,png}', { eager: true, import: 'default' });

const NAME_BY_ID = { zorro: 'rufo', colibri: 'iris', oso: 'bruno', rana: 'pepa', lin: 'lin' };
const ACTION_FILE = { rufo: 'explora', iris: 'fotografia', bruno: 'anota', pepa: 'anuncia' };

const byName = {};
for (const [path, url] of Object.entries(FILES)) {
  const name = path.split('/').pop().replace(/\.(webp|png)$/, '');
  byName[name] = url;
}

/** Imagen de un personaje en una pose. id: 'zorro' | 'colibri' | 'oso' | 'rana' | 'lin' */
export function poseImage(id, pose) {
  const name = NAME_BY_ID[id];
  if (!name) return null;

  const file = pose === 'accion' ? ACTION_FILE[name] : pose;
  const found = file && byName[`${name}-${file}`];
  if (found) return found;

  if (id === 'lin') return LIN_POSES[pose] ?? LIN_POSES.base;
  return COMPANION_IMAGES[id] ?? null;
}
