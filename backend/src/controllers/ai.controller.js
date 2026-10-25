import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import { identifyFromPhoto } from '../services/ai/identification.service.js';

/** El hueco de IA: la lógica real vive en services/ai/identification.service.js */
export const identify = asyncHandler(async (req, res) => {
  sendOk(res, await identifyFromPhoto({ photoUrl: req.body.photoUrl }));
});
