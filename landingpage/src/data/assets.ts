import heroSmall from '../assets/hero/hero-1200.webp';
import heroLarge from '../assets/hero/hero-2000.webp';

import linBase from '../assets/lin/lin-base.webp';
import linSaludo from '../assets/lin/lin-saludo.webp';
import linObserva from '../assets/lin/lin-observa.webp';
import linFoto from '../assets/lin/lin-foto.webp';
import linCelebra from '../assets/lin/lin-celebra.webp';
import linMapa from '../assets/lin/lin-mapa.webp';
import linHablaAbierta from '../assets/poses/lin-habla_abierta.webp';
import linHablaCerrada from '../assets/poses/lin-habla_cerrada.webp';

import zorro from '../assets/companions/companion-zorro.webp';
import colibri from '../assets/companions/companion-colibri.webp';
import oso from '../assets/companions/companion-oso.webp';
import rana from '../assets/companions/companion-rana.webp';

import rufoExplora from '../assets/poses/rufo-explora.webp';
import rufoCelebra from '../assets/poses/rufo-celebra.webp';
import irisFotografia from '../assets/poses/iris-fotografia.webp';
import irisCelebra from '../assets/poses/iris-celebra.webp';
import brunoAnota from '../assets/poses/bruno-anota.webp';
import brunoCelebra from '../assets/poses/bruno-celebra.webp';
import pepaAnuncia from '../assets/poses/pepa-anuncia.webp';
import pepaCelebra from '../assets/poses/pepa-celebra.webp';

import andreLobo from '../assets/devs/andre-lobo.webp';
import julianGato from '../assets/devs/julian-gato.webp';
import sergioRino from '../assets/devs/sergio-rino.webp';

export const HERO = { small: heroSmall, large: heroLarge };

export const LIN = {
  base: linBase,
  saludo: linSaludo,
  observa: linObserva,
  foto: linFoto,
  celebra: linCelebra,
  mapa: linMapa,
  hablaAbierta: linHablaAbierta,
  hablaCerrada: linHablaCerrada,
};

export const COMPANION_PORTRAITS = { zorro, colibri, oso, rana };

export const COMPANION_POSES = {
  zorro: { idle: rufoExplora, happy: rufoCelebra },
  colibri: { idle: irisFotografia, happy: irisCelebra },
  oso: { idle: brunoAnota, happy: brunoCelebra },
  rana: { idle: pepaAnuncia, happy: pepaCelebra },
};

export const DEVS = { andre: andreLobo, julian: julianGato, sergio: sergioRino };
