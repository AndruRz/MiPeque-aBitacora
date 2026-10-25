import { COMPANION_IMAGES } from '../assets/companions';

/**
 * Los compañeros de Lin. Son solo un identificador del perfil (campo `companion`):
 * no cambian lo que la persona puede hacer en la app.
 * `id` es el valor que se guarda en el backend (debe coincidir con backend/src/validators/user.validator.js).
 */
export const COMPANIONS = [
  {
    id: 'zorro',
    name: 'Rufo',
    species: 'Zorro',
    trait: 'Descubrir',
    story: 'Nunca se queda quieto: si hay un camino sin recorrer, ahí va. Para Rufo, cada salida es una expedición.',
    background: '#FFE9D2',
    accent: '#FF9600',
  },
  {
    id: 'colibri',
    name: 'Iris',
    species: 'Colibrí',
    trait: 'Fotografiar',
    story: 'Se queda quieta en el aire para no perderse ni un detalle. Tiene el ojo más rápido del grupo.',
    background: '#DDF4FF',
    accent: '#1CB0F6',
  },
  {
    id: 'oso',
    name: 'Bruno',
    species: 'Oso',
    trait: 'Aprender',
    story: 'Lleva su libreta a todos lados y no para hasta saber el nombre de cada especie.',
    background: '#FFF3C4',
    accent: '#FFC800',
  },
  {
    id: 'rana',
    name: 'Pepa',
    species: 'Rana',
    trait: 'Compartir',
    story: 'Canta fuerte cuando encuentra algo y todo el charco se entera. Para ella, descubrir es mejor en grupo.',
    background: '#F1E3FF',
    accent: '#CE82FF',
  },
].map((companion) => ({ ...companion, image: COMPANION_IMAGES[companion.id] }));

export const getCompanion = (id) => COMPANIONS.find((companion) => companion.id === id) || null;
