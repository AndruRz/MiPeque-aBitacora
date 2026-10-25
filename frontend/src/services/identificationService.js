import { AI_RESULT } from '../helpers/aiMessages';
import { request } from './api';

const IDENTIFY_TIMEOUT_MS = 45000;

const statusFromError = (error) => (error?.code === 'TOO_MANY_REQUESTS' ? AI_RESULT.RATE_LIMITED : AI_RESULT.UNAVAILABLE);

const normalize = (data) => ({
  enabled: data.enabled !== false,
  status: data.status ?? (data.suggestions?.length ? AI_RESULT.OK : AI_RESULT.NOT_SURE),
  suggestions: data.suggestions ?? [],
  companionNote: data.companionNote ?? null,
});

const failed = (error) => ({ enabled: true, status: statusFromError(error), suggestions: [], companionNote: null });

async function post(path, body) {
  try {
    return normalize(await request(path, { method: 'POST', body, timeoutMs: IDENTIFY_TIMEOUT_MS }));
  } catch (error) {
    return failed(error);
  }
}

export const suggestSpecies = ({ photoUrl, companion }) => post('/ai/identify', { photoUrl, companion });

export const suggestSpeciesFromImage = ({ image, mimeType, companion }) => post('/ai/identify-image', { image, mimeType, companion });
