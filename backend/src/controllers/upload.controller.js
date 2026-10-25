import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as uploads from '../services/upload.service.js';

/** Entrega la firma para que el celular suba UNA foto directo a Cloudinary (en la carpeta de esa persona). */
export const sign = asyncHandler(async (req, res) => {
  sendOk(res, uploads.signUpload(req.user.uid, req.body.photoId));
});
