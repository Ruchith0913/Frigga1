// In local Vite dev, default to the local Express server.
// In production (Vercel), default to same-origin /api which is routed to the
// backend service by vercel.json rewrites. VITE_API_URL can override either.
const DEFAULT_API_BASE = import.meta.env.DEV ? 'http://localhost:5000/api' : '/api';
const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API_BASE).replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    throw new Error('Unable to reach the server. Make sure the backend is running.');
  }

  // 204 No Content
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data && (data.message || (Array.isArray(data.details) && data.details.join(', ')))) ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.details = data && data.details;
    throw error;
  }

  return data;
}

const toQuery = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      search.set(key, value);
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
};

export const getTasks = (params) => request(`/tasks${toQuery(params)}`);
export const getTaskStats = () => request('/tasks/stats');
export const getTask = (id) => request(`/tasks/${id}`);
export const createTask = (payload) =>
  request('/tasks', { method: 'POST', body: JSON.stringify(payload) });
export const updateTask = (id, payload) =>
  request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchTask = (id, payload) =>
  request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: 'DELETE' });
