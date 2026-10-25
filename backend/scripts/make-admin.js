/**
 * Convierte una cuenta existente en administrador.
 * Uso:  npm run make-admin -- correo@ejemplo.com
 * (la persona debe haberse registrado antes desde la app)
 */
import { assertEnv } from '../src/config/env.js';
import { getAuth } from '../src/config/firebase.js';
import { ROLES } from '../src/utils/constants.js';
import * as userService from '../src/services/user.service.js';

assertEnv();

const email = process.argv[2];
if (!email) {
  console.error('Falta el correo.  Uso: npm run make-admin -- correo@ejemplo.com');
  process.exit(1);
}

try {
  const user = await getAuth().getUserByEmail(email.trim().toLowerCase());
  await userService.setRole(user.uid, ROLES.ADMIN);
  console.log(`Listo: ${email} ahora es administrador. Debe iniciar sesión de nuevo.`);
  process.exit(0);
} catch (error) {
  console.error('No se pudo asignar el rol:', error.message);
  process.exit(1);
}
