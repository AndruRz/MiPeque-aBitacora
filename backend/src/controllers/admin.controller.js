import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import { badRequest } from '../utils/AppError.js';
import * as notificationService from '../services/notification.service.js';
import * as userService from '../services/user.service.js';

export const listUsers = asyncHandler(async (req, res) => {
  sendOk(res, await userService.listUsers(req.query));
});

export const setUserRole = asyncHandler(async (req, res) => {
  if (req.params.uid === req.user.uid) throw badRequest('No puedes cambiar tu propio rol');
  sendOk(res, { user: await userService.setRole(req.params.uid, req.body.role) });
});

export const setUserStatus = asyncHandler(async (req, res) => {
  if (req.params.uid === req.user.uid) throw badRequest('No puedes bloquear tu propia cuenta');
  sendOk(res, { user: await userService.setStatus(req.params.uid, req.body.status) });
});

export const broadcastNotification = asyncHandler(async (req, res) => {
  sendOk(res, await notificationService.broadcast(req.body));
});
