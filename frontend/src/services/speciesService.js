import { request } from './api';

export function listSpecies({ group, page = 1, near }) {
  const params = new URLSearchParams({ page: String(page) });
  if (group && group !== 'todos') params.set('group', group);
  if (near) {
    params.set('lat', String(near.lat));
    params.set('lng', String(near.lng));
  }
  return request(`/species?${params}`);
}

export function searchSpecies(text) {
  return request(`/species/search?q=${encodeURIComponent(text)}`);
}

export async function getSpecies(id) {
  const { species } = await request(`/species/${id}`);
  return species;
}

export function getSpeciesMedia(id) {
  return request(`/species/${id}/media`);
}

export function getSpeciesSounds(id) {
  return request(`/species/${id}/sounds`);
}

// Foro de cada especie
export function listComments(speciesId, { before } = {}) {
  const query = before ? `?before=${encodeURIComponent(before)}` : '';
  return request(`/species/${speciesId}/comments${query}`);
}

export async function createComment(speciesId, text) {
  const { comment } = await request(`/species/${speciesId}/comments`, { method: 'POST', body: { text } });
  return comment;
}

export function deleteComment(speciesId, commentId) {
  return request(`/species/${speciesId}/comments/${commentId}`, { method: 'DELETE' });
}
