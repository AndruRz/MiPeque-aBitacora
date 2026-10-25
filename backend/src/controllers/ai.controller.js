import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import { identifyFromImageData, identifyFromPhoto } from '../services/ai/identification.service.js';
import { parseImageData } from '../services/ai/identify/imageData.js';

export const identify = asyncHandler(async (req, res) => {
  const { photoUrl, companion } = req.body;
  sendOk(res, await identifyFromPhoto({ uid: req.user.uid, photoUrl, companion }));
});

export const identifyImage = asyncHandler(async (req, res) => {
  const { companion } = req.body;
  const image = parseImageData(req.body);
  sendOk(res, await identifyFromImageData({ uid: req.user.uid, image, companion }));
});
