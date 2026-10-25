import { badRequest } from '../../../utils/AppError.js';

const MAX_BYTES = 700 * 1024;

const MAGIC = {
  'image/jpeg': (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8,
  'image/png': (bytes) => bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47,
  'image/webp': (bytes) => bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP',
};

export function parseImageData({ image, mimeType }) {
  const bytes = Buffer.from(image, 'base64');
  if (bytes.length === 0 || bytes.length > MAX_BYTES) throw badRequest('La imagen es demasiado grande o está vacía.');
  if (!MAGIC[mimeType]?.(bytes)) throw badRequest('La imagen no tiene un formato válido.');
  return { mimeType, data: bytes.toString('base64'), bytes: bytes.length };
}
