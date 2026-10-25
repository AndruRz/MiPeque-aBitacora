/**
 * ============================================================================
 *  HUECO PARA EL RECONOCIMIENTO CON IA  (todavía no hace nada)
 * ============================================================================
 *  Este es el ÚNICO archivo del backend que hay que completar cuando llegue el momento.
 *  Todo lo demás (ruta POST /api/ai/identify, validación, pantalla "Sugerir especie",
 *  estados de identificación) ya está conectado y espera lo que devuelva esta función.
 *
 *  Contrato de entrada:   { photoUrl }   → foto ya subida a Cloudinary (https)
 *  Contrato de salida:    {
 *                           enabled: boolean,            // false = la app oculta el botón/avisa
 *                           suggestions: [{
 *                             speciesId,                 // id de iNaturalist (enlaza con la ficha)
 *                             scientificName,
 *                             commonName,                // o null
 *                             confidence,                // 0..1
 *                             photo,                     // { thumb, medium } o null
 *                             group,
 *                           }]                           // máximo 5, de mayor a menor confianza
 *                         }
 *
 *  Plan para completarlo (Gemini):
 *   1. Descargar la imagen de `photoUrl` (es https de Cloudinary; ya viene reducida a ~1600 px).
 *   2. Llamar a Gemini (env.ai.geminiApiKey) pidiendo, en JSON, hasta 5 candidatos:
 *        [{ "scientificName": "...", "confidence": 0.0-1.0 }]
 *   3. Resolver cada nombre contra iNaturalist con inaturalist.autocompleteTaxa(nombre)
 *      (services/species/inaturalist.client.js), quedarse con el primero que sea rank "species"
 *      y convertirlo con mapTaxonSummary (services/species/species.mapper.js) para obtener speciesId.
 *   4. Descartar lo que no se resuelva y devolver { enabled: true, suggestions }.
 *
 *  Los datos de la especie (nombre, grupo, conservación) siguen saliendo de iNaturalist, nunca de la IA:
 *  la IA solo propone el nombre.
 * ============================================================================
 */
import { env } from '../../config/env.js';

/** Cámbialo a true cuando `identifyFromPhoto` esté implementada. */
const IMPLEMENTED = false;

export const isIdentificationEnabled = () => IMPLEMENTED && Boolean(env.ai.geminiApiKey);

export async function identifyFromPhoto({ photoUrl }) { // eslint-disable-line no-unused-vars
  if (!isIdentificationEnabled()) return { enabled: false, suggestions: [] };

  // TODO(IA): implementar los pasos 1-4 descritos arriba.
  return { enabled: false, suggestions: [] };
}
