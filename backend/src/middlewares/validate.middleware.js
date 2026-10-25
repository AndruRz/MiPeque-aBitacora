import { AppError } from '../utils/AppError.js';

/**
 * Valida req[source] con un esquema zod y reemplaza el valor por el dato limpio.
 * Uso: validate(registerSchema) | validate(querySchema, 'query')
 */
export const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(400, 'VALIDATION_ERROR', details[0]?.message || 'Datos no válidos', details));
    }
    // En Express 4 req.query es asignable; guardamos el resultado limpio.
    req[source] = result.data;
    return next();
  };
