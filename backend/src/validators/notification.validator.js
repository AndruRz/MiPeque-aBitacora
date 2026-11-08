import { z } from 'zod';

const docId = z.string().min(1, 'Identificador no válido').max(40, 'Identificador no válido');
const token = z.string().min(20, 'Token no válido').max(4096, 'Token no válido');

export const idParamSchema = z.object({ id: docId });

export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  before: docId.optional(),
});

export const markReadSchema = z
  .object({
    ids: z.array(docId).min(1).max(100).optional(),
    all: z.literal(true).optional(),
  })
  .refine((data) => data.ids || data.all, { message: 'Indica qué notificaciones marcar' });

export const preferencesSchema = z
  .object({
    comments: z.boolean().optional(),
    announcements: z.boolean().optional(),
    daily: z.boolean().optional(),
    reminders: z.boolean().optional(),
    pending: z.boolean().optional(),
    hour: z.number().int('Hora no válida').min(0, 'Hora no válida').max(23, 'Hora no válida').optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'No hay preferencias para actualizar' });

export const registerDeviceSchema = z.object({
  token,
  platform: z.enum(['android', 'ios', 'web']).default('android'),
});

export const removeDeviceSchema = z.object({ token });

/** delay: segundos de espera antes de enviar (sirve para probar con la app cerrada). */
export const testSchema = z.object({ delay: z.number().int().min(0).max(30).default(0) });

export const broadcastSchema = z.object({
  title: z.string().trim().min(2, 'Mínimo 2 caracteres').max(60, 'Máximo 60 caracteres'),
  body: z.string().trim().min(2, 'Mínimo 2 caracteres').max(200, 'Máximo 200 caracteres'),
});
