import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { newId } from '../helpers/sightings';

/**
 * Cámara, galería y GPS del celular (plugins de Capacitor; en el navegador usan el selector de archivos y la API web).
 * Toda foto se vuelve a dibujar en un canvas: eso la reduce y, de paso, BORRA el EXIF
 * (la ubicación escondida que traen las fotos). La ubicación del avistamiento es solo la que la persona elija.
 */
const FULL_MAX_SIDE = 1600;
const THUMB_MAX_SIDE = 360;

export class CaptureError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CaptureError';
    this.code = code;
  }
}

const isCancel = (error) => /cancel/i.test(error?.message ?? '');

/**
 * Abre la cámara o la galería. Devuelve la foto original (Blob) o null si la persona cancela.
 *  source: 'camera' | 'gallery'
 */
export async function pickPhoto(source) {
  try {
    const photo = await Camera.getPhoto({
      source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
      resultType: CameraResultType.Uri,
      quality: 90,
      correctOrientation: true,
      saveToGallery: false,
      webUseInput: true, // en el navegador, el selector de archivos (no pide instalar nada más)
    });
    if (!photo.webPath) throw new Error('sin imagen');
    const response = await fetch(photo.webPath);
    return await response.blob();
  } catch (error) {
    if (isCancel(error)) return null;
    if (/denied|permission/i.test(error?.message ?? '')) {
      throw new CaptureError('DENIED', 'No tenemos permiso para usar la cámara o las fotos. Puedes activarlo en los ajustes del celular.');
    }
    throw new CaptureError('FAILED', 'No pudimos abrir la cámara. Inténtalo de nuevo.');
  }
}

function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new CaptureError('IMAGE', 'No pudimos leer esa imagen. Prueba con otra.'));
    };
    image.src = url;
  });
}

function render(image, maxSide, quality) {
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(image, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve({ blob, width, height }) : reject(new CaptureError('IMAGE', 'No pudimos procesar la foto.'))),
      'image/jpeg',
      quality
    );
  });
}

/** Foto original → { id, full, thumb, width, height } (JPEG reducido y sin EXIF). */
export async function processImage(blob) {
  const image = await loadImage(blob);
  const full = await render(image, FULL_MAX_SIDE, 0.82);
  const thumb = await render(image, THUMB_MAX_SIDE, 0.7);
  return { id: newId(), full: full.blob, thumb: thumb.blob, width: full.width, height: full.height };
}

function toGeoError(error) {
  const text = error?.message ?? '';
  if (error?.code === 1 || /denied|permission/i.test(text)) {
    return new CaptureError('DENIED', 'No tenemos permiso para usar tu ubicación. Actívalo en los ajustes o elige el punto en el mapa.');
  }
  if (error?.code === 3 || /timeout|timed out/i.test(text)) {
    return new CaptureError('TIMEOUT', 'La ubicación tardó demasiado. Inténtalo de nuevo o elige el punto en el mapa.');
  }
  return new CaptureError('UNAVAILABLE', 'No pudimos obtener tu ubicación. Elige el punto en el mapa.');
}

/** Posición actual: { lat, lng, accuracy, source: 'gps' }. Lanza CaptureError con un mensaje listo para mostrar. */
export async function getCurrentPosition() {
  try {
    await Geolocation.requestPermissions(); // en el navegador no existe: el permiso lo pide getCurrentPosition
  } catch {
    // nada: se intenta igual
  }

  try {
    const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
    return {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy ?? null,
      source: 'gps',
    };
  } catch (error) {
    throw toGeoError(error);
  }
}

const AI_MAX_SIDE = 1024;

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(new CaptureError('IMAGE', 'No pudimos preparar la foto para la IA.'));
    reader.readAsDataURL(blob);
  });

export async function prepareForAi(blob) {
  const image = await loadImage(blob);
  let quality = 0.8;
  let rendered = await render(image, AI_MAX_SIDE, quality);
  while (rendered.blob.size > 600 * 1024 && quality > 0.4) {
    quality -= 0.15;
    rendered = await render(image, AI_MAX_SIDE, quality);
  }
  return { image: await blobToBase64(rendered.blob), mimeType: 'image/jpeg' };
}
