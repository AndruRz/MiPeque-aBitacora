import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as publicProfileService from '../services/publicProfile.service.js';

export const getOne = asyncHandler(async (req, res) => {
  sendOk(res, { profile: await publicProfileService.getPublicProfile(req.params.uid) });
});
