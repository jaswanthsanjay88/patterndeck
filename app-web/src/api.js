const TOKEN_KEY = 'sv_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

async function req(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(path, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  screens: () => req('/api/screens'),
  flows: () => req('/api/flows'),
  filters: () => req('/api/filters'),
  signup: (name, email, password) => req('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  login: (email, password) => req('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => req('/api/auth/me'),
  collections: () => req('/api/collections'),
  createCollection: (name) => req('/api/collections', { method: 'POST', body: JSON.stringify({ name }) }),
  deleteCollection: (id) => req(`/api/collections/${id}`, { method: 'DELETE' }),
  addItem: (id, kind, itemId) => req(`/api/collections/${id}/items`, { method: 'POST', body: JSON.stringify({ kind, itemId }) }),
  removeItem: (id, kind, itemId) => req(`/api/collections/${id}/items`, { method: 'DELETE', body: JSON.stringify({ kind, itemId }) }),
  createScreen: (body) => req('/api/screens', { method: 'POST', body: JSON.stringify(body) }),
  createFlow: (body) => req('/api/flows', { method: 'POST', body: JSON.stringify(body) }),
};
