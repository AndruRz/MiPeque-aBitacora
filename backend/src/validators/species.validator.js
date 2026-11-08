import { z } from 'zod';
import { SPECIES_GROUP_KEYS } from '../utils/speciesGroups.js';

export const listSpeciesQuerySchema = z
  .object({
    group: z.enum(SPECIES_GROUP_KEYS, { errorMap: () => ({ message: 'Grupo no válido' }) }).optional(),
    page: z.coerce.number().int().min(1).max(50).default(1),
    lat: z.coerce.number().min(-90, 'Latitud no válida').max(90, 'Latitud no válida').optional(),
    lng: z.coerce.number().min(-180, 'Longitud no válida').max(180, 'Longitud no válida').optional(),
  })
  .refine((query) => (query.lat === undefined) === (query.lng === undefined), {
    message: 'Envía la latitud y la longitud juntas',
    path: ['lat'],
  });

export const searchSpeciesQuerySchema = z.object({
  q: z.string().trim().min(2, 'Escribe al menos 2 letras').max(60, 'Máximo 60 caracteres'),
});

export const speciesIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Identificador no válido'),
});

// Los ids de comentario son llaves "push" de Firebase (letras, números, "-" y "_")
const commentId = z.string().regex(/^[-\w]{10,40}$/, 'Comentario no válido');

export const speciesCommentParamsSchema = z.object({
  id: z.coerce.number().int().positive('Identificador no válido'),
  commentId,
});

export const listCommentsQuerySchema = z.object({
  before: commentId.optional(),
});

export const createCommentSchema = z.object({
  text: z.string().trim().min(1, 'Escribe algo antes de enviar').max(500, 'Máximo 500 caracteres'),
});
