import fs from 'node:fs/promises';
import path from 'node:path';

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

export async function loadImage(source) {
  if (/^https?:\/\//i.test(source)) {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`La URL respondió ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    const mimeType = (response.headers.get('content-type') ?? 'image/jpeg').split(';')[0];
    return { mimeType, data: buffer.toString('base64'), bytes: buffer.length };
  }

  const mimeType = MIME[path.extname(source).toLowerCase()];
  if (!mimeType) throw new Error('Usa un archivo .jpg, .png o .webp');
  const buffer = await fs.readFile(source);
  return { mimeType, data: buffer.toString('base64'), bytes: buffer.length };
}
