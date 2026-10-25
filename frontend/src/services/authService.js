import { request } from './api';

export const register = ({ displayName, email, password }) =>
  request('/auth/register', { method: 'POST', body: { displayName, email, password }, auth: false });

export const login = ({ email, password }) =>
  request('/auth/login', { method: 'POST', body: { email, password }, auth: false });

export const fetchMe = async () => (await request('/auth/me')).user;

export const logout = () => request('/auth/logout', { method: 'POST' });

export const updateProfile = async (changes) =>
  (await request('/users/me', { method: 'PATCH', body: changes })).user;
