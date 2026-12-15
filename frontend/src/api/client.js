import { API_BASE_URL } from "../config/env.js";

const TOKEN_KEY = "jeevaya_access_token";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  },
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, options = {}) {
  const token = tokenStorage.get();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.message || `Request failed (${res.status})`);
  }
  return payload.data;
}

export const authApi = {
  register: (body) => request("/user/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body) => request("/user/login", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request("/user/logout", { method: "POST" }),
  me: () => request("/user/me"),
};

export const vitalsApi = {
  list: () => request("/vital"),
  latest: () => request("/vital/latest"),
  simulateSync: (body = {}) =>
    request("/vital/simulate-sync", { method: "POST", body: JSON.stringify(body) }),
};

export const sosApi = {
  list: () => request("/sos"),
  trigger: (body = {}) => request("/sos", { method: "POST", body: JSON.stringify(body) }),
  updateStatus: (id, status) =>
    request(`/sos/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};

export const nurseBookingApi = {
  list: () => request("/nurse-booking"),
  create: (body) =>
    request("/nurse-booking", { method: "POST", body: JSON.stringify(body) }),
  updateStatus: (id, status) =>
    request(`/nurse-booking/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
