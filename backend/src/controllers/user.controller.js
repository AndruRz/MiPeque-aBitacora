import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as userService from '../services/user.service.js';

export const getMyProfile = asyncHandler(async (req, res) => {
  sendOk(res, { user: await userService.getProfileOrFail(req.user.uid) });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  sendOk(res, { user: await userService.updateProfile(req.user.uid, req.body) });
});
