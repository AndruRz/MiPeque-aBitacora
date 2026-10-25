import { AppError } from './AppError.js';

export async function fetchJson(url, { headers, timeoutMs = 10000, source, allowNotFound = false } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', ...headers },
      signal: controller.signal,
    });

    if (response.status === 404 && allowNotFound) return null;
    if (response.status === 429) {
      throw new AppError(503, 'SOURCE_BUSY', `${source} está limitando las consultas. Inténtalo en un momento.`);
    }
    if (!response.ok) {
      throw new AppError(502, 'SOURCE_ERROR', `${source} no respondió correctamente (${response.status})`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(502, 'SOURCE_UNREACHABLE', `No se pudo consultar ${source}`);
  } finally {
    clearTimeout(timer);
  }
}
