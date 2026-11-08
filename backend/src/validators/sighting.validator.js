import { z } from 'zod';
import { IDENTIFICATION_STATUS, MAX_PHOTOS, VISIBILITY } from '../utils/sightings.js';
import { COMPANION_IDS } from '../services/ai/personas/personas.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const uuid = z.string().uuid('Identificador no válido');
// Los ids de comentario son llaves "push" de Firebase (letras, números, "-" y "_")
const commentId = z.string().regex(/^[-\w]{10,40}$/, 'Comentario no válido');

export const sightingIdParamSchema = z.object({ id: uuid });
export const sightingCommentParamsSchema = z.object({ id: uuid, commentId });

const photoSchema = z.object({
  id: uuid,
  url: z.string().url('Foto no válida').max(500),
  width: z.number().int().min(1).max(10000),
  height: z.number().int().min(1).max(10000),
});

const locationSchema = z.object({
  lat: z.number().min(-90, 'Latitud no válida').max(90, 'Latitud no válida'),
  lng: z.number().min(-180, 'Longitud no válida').max(180, 'Longitud no válida'),
  accuracy: z.number().min(0).max(100000).nullish(),
  source: z.enum(['gps', 'manual']),
});

const suggestionSchema = z.object({
  speciesId: z.number().int().positive(),
  scientificName: z.string().trim().min(1).max(120),
  commonName: z.string().trim().max(120).nullish(),
  confidence: z.number().min(0).max(1).nullish(),
});

const identificationSchema = z.object({
  status: z.enum(Object.values(IDENTIFICATION_STATUS)),
  source: z.enum(['user', 'ai']).nullish(),
  suggestions: z.array(suggestionSchema).max(5).default([]),
});

/** PUT /sightings/:id — crea o actualiza (el id lo genera el celular, así reintentar nunca duplica). */
export const upsertSightingSchema = z.object({
  visibility: z.enum(Object.values(VISIBILITY), { errorMap: () => ({ message: 'Visibilidad no válida' }) }),
  photos: z
    .array(photoSchema)
    .min(1, 'Agrega al menos una foto')
    .max(MAX_PHOTOS, `Máximo ${MAX_PHOTOS} fotos`)
    .refine((photos) => new Set(photos.map((photo) => photo.id)).size === photos.length, 'Fotos repetidas'),
  location: locationSchema.nullable().default(null),
  speciesId: z.number().int().positive().nullable().default(null),
  identification: identificationSchema.optional(),
  notes: z.string().trim().max(500, 'Máximo 500 caracteres').default(''),
  observedAt: z
    .string()
    .datetime({ offset: true, message: 'Fecha no válida' })
    .refine((value) => new Date(value).getTime() <= Date.now() + ONE_DAY_MS, 'La fecha no puede estar en el futuro'),
});

export const listPublicQuerySchema = z
  .object({
    before: uuid.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    lat: z.coerce.number().min(-90, 'Latitud no válida').max(90, 'Latitud no válida').optional(),
    lng: z.coerce.number().min(-180, 'Longitud no válida').max(180, 'Longitud no válida').optional(),
    radiusKm: z.coerce.number().min(1).max(500).optional(),
  })
  .refine((query) => (query.lat === undefined) === (query.lng === undefined), {
    message: 'Envía la latitud y la longitud juntas',
    path: ['lat'],
  });

export const signUploadSchema = z.object({ photoId: uuid });

const companionId = z.enum(COMPANION_IDS).optional();

export const identifySchema = z.object({
  photoUrl: z.string().url('Foto no válida').max(500),
  companion: companionId,
});

export const identifyImageSchema = z.object({
  image: z.string().min(100).max(950000),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  companion: companionId,
});
