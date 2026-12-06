import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, darDeBajaPersona, inscribirPersona, listarDisponibles, listarTalleres } from '../services/api.js';

const respuesta = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe('services/api', () => {
  it('devuelve el contenido de data en las respuestas exitosas', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuesta(200, { data: [{ id: '1' }] }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(listarTalleres()).resolves.toEqual([{ id: '1' }]);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/talleres$/);
  });

  it('listarDisponibles usa /api/talleres/disponibles', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuesta(200, { data: [] }));
    vi.stubGlobal('fetch', fetchMock);
    await listarDisponibles();
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/talleres\/disponibles$/);
  });

  it('convierte { error } del contrato en un ApiError con el mensaje de la API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(respuesta(409, { error: { code: 'TALLER_FULL', message: 'El taller no tiene cupo disponible.' } })),
    );
    const error = await inscribirPersona('abc', { nombre: 'Ana', email: 'ana@mail.com' }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('El taller no tiene cupo disponible.');
    expect(error.status).toBe(409);
    expect(error.code).toBe('TALLER_FULL');
  });

  it('informa un mensaje legible cuando no hay conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const error = await listarTalleres().catch((e) => e);
    expect(error.code).toBe('NETWORK_ERROR');
    expect(error.message).toMatch(/No se pudo conectar/);
  });

  it('codifica el email en la URL de baja y usa DELETE', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuesta(200, { data: {} }));
    vi.stubGlobal('fetch', fetchMock);
    await darDeBajaPersona('abc', 'ana+taller@mail.com');
    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/talleres\/abc\/inscripciones\/ana%2Btaller%40mail\.com$/);
    expect(opciones.method).toBe('DELETE');
  });
});
