import { COMPANION_PORTRAITS, COMPANION_POSES } from './assets';

export type CompanionId = 'zorro' | 'colibri' | 'oso' | 'rana';

export type Companion = {
  id: CompanionId;
  name: string;
  species: string;
  trait: string;
  story: string;
  background: string;
  portrait: string;
  idle: string;
  happy: string;
};

const BASE: Omit<Companion, 'portrait' | 'idle' | 'happy'>[] = [
  {
    id: 'zorro',
    name: 'Rufo',
    species: 'Zorro',
    trait: 'Descubrir',
    story:
      'Nunca se queda quieto: si hay un camino sin recorrer, ahí va. Para Rufo, cada salida es una expedición.',
    background: '#FFE9D2',
  },
  {
    id: 'colibri',
    name: 'Iris',
    species: 'Colibrí',
    trait: 'Fotografiar',
    story:
      'Se queda quieta en el aire para no perderse ni un detalle. Tiene el ojo más rápido del grupo.',
    background: '#DDF4FF',
  },
  {
    id: 'oso',
    name: 'Bruno',
    species: 'Oso',
    trait: 'Aprender',
    story: 'Lleva su libreta a todos lados y no para hasta saber el nombre de cada especie.',
    background: '#FFF3C4',
  },
  {
    id: 'rana',
    name: 'Pepa',
    species: 'Rana',
    trait: 'Compartir',
    story:
      'Canta fuerte cuando encuentra algo y todo el charco se entera. Para ella, descubrir es mejor en grupo.',
    background: '#F1E3FF',
  },
];

export const COMPANIONS: Companion[] = BASE.map((c) => ({
  ...c,
  portrait: COMPANION_PORTRAITS[c.id],
  idle: COMPANION_POSES[c.id].idle,
  happy: COMPANION_POSES[c.id].happy,
}));
