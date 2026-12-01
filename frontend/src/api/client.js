const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

export function getStoredToken() {
  return localStorage.getItem("cinemahub_token") || "";
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem("cinemahub_token", token);
  } else {
    localStorage.removeItem("cinemahub_token");
  }
}

export async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const err = new Error(
      data?.error?.mensaje || `Error HTTP ${response.status}`
    );
    err.status = response.status;
    err.detalles = data?.error?.detalles;
    throw err;
  }

  return data;
}
