const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

// Recupera el token persistido para mantener la sesión entre recargas.
export function getStoredToken() {
  return localStorage.getItem("cinemahub_token") || "";
}

// Guarda el token recibido al autenticar o lo elimina al cerrar sesión.
export function setStoredToken(token) {
  if (token) {
    localStorage.setItem("cinemahub_token", token);
  } else {
    localStorage.removeItem("cinemahub_token");
  }
}

// Centraliza las solicitudes: añade credenciales, interpreta JSON y convierte errores HTTP en excepciones.
export async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    // Solo se marca el cuerpo como JSON cuando la solicitud realmente incluye uno.
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // Algunas respuestas de error pueden no tener un cuerpo JSON legible.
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
