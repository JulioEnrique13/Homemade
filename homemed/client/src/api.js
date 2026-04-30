// Tiny fetch wrapper that talks to /api on the same origin.
// Stores the JWT in localStorage. Both husband and wife each get their own token.

const TOKEN_KEY = 'homemed.token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t) {
  localStorage.setItem(TOKEN_KEY, t);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const r = await fetch(`/api${path}`, {
    ...opts,
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  if (r.status === 401) {
    clearToken();
    localStorage.removeItem('homemed.user');
    if (window.location.pathname !== '/login') window.location.href = '/login';
    throw new Error('Session expired. Please sign in again.');
  }
  if (!r.ok) {
    let msg = 'Request failed.';
    try {
      msg = (await r.json()).error || msg;
    } catch {}
    throw new Error(msg);
  }
  return r.json();
}

export const api = {
  // auth
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: { username, password } }),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    }),
  registerUser: (username, password) =>
    request('/auth/register', { method: 'POST', body: { username, password } }),

  // meds
  listMeds: (status) => request(`/meds?status=${encodeURIComponent(status)}`),
  addMed: (m) => request('/meds', { method: 'POST', body: m }),
  updateMed: (id, m) => request(`/meds/${id}`, { method: 'PATCH', body: m }),
  moveToHistory: (id, reason) =>
    request(`/meds/${id}/move-to-history`, { method: 'POST', body: { reason } }),
  restoreMed: (id) => request(`/meds/${id}/restore`, { method: 'POST' }),
  deleteMed: (id) => request(`/meds/${id}`, { method: 'DELETE' }),

  // OCR scan — sends multipart/form-data, not JSON
  scanImage: async (blob) => {
    const fd = new FormData();
    fd.append('image', blob, 'scan.jpg');
    const token = getToken();
    const r = await fetch('/api/scan', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    if (!r.ok) {
      let msg = 'Scan failed.';
      try {
        msg = (await r.json()).error || msg;
      } catch {}
      throw new Error(msg);
    }
    return r.json();
  },
};
