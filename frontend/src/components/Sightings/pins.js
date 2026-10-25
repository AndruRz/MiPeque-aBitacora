import L from 'leaflet';

/**
 * Pines del mapa dibujados con CSS en línea (los íconos por defecto de Leaflet no cargan bien con Vite).
 * La punta de la gota apunta al sitio exacto.
 */
const makePin = (color) =>
  L.divIcon({
    className: 'bitacora-pin',
    html:
      `<span style="position:relative;top:8px;display:block;box-sizing:border-box;width:26px;height:26px;margin:0 2px;` +
      `border:3px solid #fff;border-radius:50% 50% 50% 0;background:${color};box-shadow:0 2px 6px rgba(0,0,0,.35);transform:rotate(-45deg)">` +
      `<span style="position:absolute;top:50%;left:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff"></span></span>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });

export const PIN_MINE = makePin('#58cc02');
export const PIN_COMMUNITY = makePin('#1cb0f6');
