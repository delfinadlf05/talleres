// Única capa que habla con el backend. Los componentes nunca usan fetch directamente.
const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.', {
      code: 'NETWORK_ERROR',
    });
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // respuesta sin cuerpo JSON
  }

  if (!response.ok) {
    throw new ApiError(body?.error?.message ?? 'Ocurrió un error inesperado. Intentá de nuevo.', {
      status: response.status,
      code: body?.error?.code,
      details: body?.error?.details,
    });
  }
  return body?.data ?? null;
}

export const listarTalleres = () => request('/api/talleres');

export const listarDisponibles = () => request('/api/talleres/disponibles');

export const crearTaller = (datos) => request('/api/talleres', { method: 'POST', body: JSON.stringify(datos) });

export const inscribirPersona = (tallerId, datos) =>
  request(`/api/talleres/${tallerId}/inscripciones`, { method: 'POST', body: JSON.stringify(datos) });

export const darDeBajaPersona = (tallerId, email) =>
  request(`/api/talleres/${tallerId}/inscripciones/${encodeURIComponent(email)}`, { method: 'DELETE' });
