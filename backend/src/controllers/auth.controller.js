import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as authService from '../services/auth.service.js';
import * as userService from '../services/user.service.js';

export const register = asyncHandler(async (req, res) => {
  const session = await authService.register(req.body);
  sendOk(res, session, 201);
});

export const login = asyncHandler(async (req, res) => {
  const session = await authService.login(req.body);
  sendOk(res, session);
});

export const refresh = asyncHandler(async (req, res) => {
  const session = await authService.refresh(req.body);
  sendOk(res, session);
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user.uid);
  sendOk(res, { message: 'Sesión cerrada' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body);
  sendOk(res, { message: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña' });
});

export const changePassword = asyncHandler(async (req, res) => {
  const tokens = await authService.changePassword(req.user.uid, req.body);
  sendOk(res, { message: 'Contraseña actualizada', tokens });
});

/** Restaura la sesión al abrir la app: devuelve el usuario del token actual. */
export const me = asyncHandler(async (req, res) => {
  const user = await userService.getProfileOrFail(req.user.uid);
  sendOk(res, { user });
});
