import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as service from '../services/notification.service.js';

export const list = asyncHandler(async (req, res) => {
  sendOk(res, await service.listNotifications(req.user.uid, req.query));
});

export const unreadCount = asyncHandler(async (req, res) => {
  sendOk(res, { count: await service.unreadCount(req.user.uid) });
});

export const markRead = asyncHandler(async (req, res) => {
  sendOk(res, await service.markRead(req.user.uid, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  await service.removeNotification(req.user.uid, req.params.id);
  sendOk(res, { deleted: true });
});

export const getPreferences = asyncHandler(async (req, res) => {
  sendOk(res, { preferences: await service.getPreferences(req.user.uid) });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  sendOk(res, { preferences: await service.updatePreferences(req.user.uid, req.body) });
});

export const registerDevice = asyncHandler(async (req, res) => {
  await service.registerDevice(req.user.uid, req.body);
  sendOk(res, { registered: true });
});

export const removeDevice = asyncHandler(async (req, res) => {
  await service.unregisterDevice(req.user.uid, req.body.token);
  sendOk(res, { removed: true });
});

export const sendTest = asyncHandler(async (req, res) => {
  sendOk(res, await service.sendTest(req.user.uid, req.body));
});
