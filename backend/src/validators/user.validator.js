import { z } from 'zod';
import { ROLES, USER_STATUS } from '../utils/constants.js';

// Compañeros de Lin (deben coincidir con frontend/src/helpers/companions.js)
const COMPANIONS = ['zorro', 'colibri', 'oso', 'rana'];

export const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(2, 'Mínimo 2 caracteres').max(50, 'Máximo 50 caracteres').optional(),
    bio: z.string().trim().max(300, 'Máximo 300 caracteres').optional(),
    photoURL: z.string().url('URL no válida').nullable().optional(),
    age: z.number({ invalid_type_error: 'La edad debe ser un número' }).int('La edad debe ser un número entero').min(5, 'La edad mínima es 5 años').max(120, 'Edad no válida').optional(),
    companion: z.enum(COMPANIONS, { errorMap: () => ({ message: 'Compañero no válido' }) }).optional(),
    interests: z
      .array(z.string().trim().min(1, 'Interés no válido').max(30, 'Interés demasiado largo'))
      .max(10, 'Máximo 10 intereses')
      .optional(),
    onboardingCompleted: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'No hay campos para actualizar' });

export const uidParamSchema = z.object({ uid: z.string().min(1) });

export const setRoleSchema = z.object({ role: z.enum([ROLES.USER, ROLES.ADMIN]) });

export const setStatusSchema = z.object({ status: z.enum([USER_STATUS.ACTIVE, USER_STATUS.BLOCKED]) });

export const listUsersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  startAfter: z.string().optional(),
});
