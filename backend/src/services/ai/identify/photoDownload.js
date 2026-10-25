const MAX_BYTES = 4 * 1024 * 1024;
const TIMEOUT_MS = 8000;

export class PhotoDownloadError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'PhotoDownloadError';
    this.status = status;
  }
}

async function download(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new PhotoDownloadError(`La foto respondió ${response.status}`, response.status);

    const mimeType = (response.headers.get('content-type') ?? '').split(';')[0].trim();
    if (!mimeType.startsWith('image/')) throw new PhotoDownloadError('La URL no es una imagen');

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length > MAX_BYTES) throw new PhotoDownloadError('La foto es demasiado grande');
    return { mimeType, data: buffer.toString('base64'), bytes: buffer.length };
  } catch (error) {
    if (error instanceof PhotoDownloadError) throw error;
    throw new PhotoDownloadError(error?.name === 'AbortError' ? 'La foto tardó demasiado en descargarse' : `No se pudo descargar la foto (${error.message})`);
  } finally {
    clearTimeout(timer);
  }
}

export async function downloadPhoto(reducedUrl, originalUrl) {
  try {
    return await download(reducedUrl);
  } catch (error) {
    if (error.status >= 400 && error.status < 500 && originalUrl) return download(originalUrl);
    throw error;
  }
}
