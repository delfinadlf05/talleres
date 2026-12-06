import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  ID_INEXISTENTE,
  api,
  crearTaller,
  darDeBaja,
  datosTaller,
  detenerBaseDeTests,
  iniciarBaseDeTests,
  inscribir,
  persona,
  vaciarBase,
} from './helpers.js';

beforeAll(iniciarBaseDeTests);
afterAll(detenerBaseDeTests);
beforeEach(vaciarBase);

describe('HU-01 · POST /api/talleres (crear)', () => {
  it('crea un taller con 201, sin inscriptos y con todos los lugares disponibles', async () => {
    const res = await api().post('/api/talleres').send(datosTaller({ cupo: 5 }));
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      nombre: 'Cerámica inicial',
      cupo: 5,
      inscriptos: [],
      lugaresDisponibles: 5,
    });
    expect(res.body.data.id).toMatch(/^[a-f\d]{24}$/);
  });

  it('recorta espacios del nombre y la descripción', async () => {
    const res = await api().post('/api/talleres').send(datosTaller({ nombre: '  Yoga  ', descripcion: '  suave ' }));
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ nombre: 'Yoga', descripcion: 'suave' });
  });

  it.each([
    ['nombre vacío', { nombre: '   ' }, 'nombre'],
    ['nombre de más de 80 caracteres', { nombre: 'a'.repeat(81) }, 'nombre'],
    ['cupo mayor a 500', { cupo: 501 }, 'cupo'],
    ['cupo 0', { cupo: 0 }, 'cupo'],
    ['cupo negativo', { cupo: -2 }, 'cupo'],
    ['cupo decimal', { cupo: 2.5 }, 'cupo'],
    ['cupo como texto', { cupo: '10' }, 'cupo'],
    ['fecha inválida', { fechaInicio: 'no-es-fecha' }, 'fechaInicio'],
    ['fecha ausente', { fechaInicio: undefined }, 'fechaInicio'],
  ])('rechaza con 400 y VALIDATION_ERROR: %s', async (_caso, overrides, campo) => {
    const res = await api().post('/api/talleres').send(datosTaller(overrides));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.field)).toContain(campo);
  });
});

describe('HU-02 · GET /api/talleres (listar)', () => {
  it('devuelve lista vacía cuando no hay talleres', async () => {
    const res = await api().get('/api/talleres');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [] });
  });

  it('lista todos los talleres (también los llenos) ordenados por fecha de inicio', async () => {
    await crearTaller({ nombre: 'Tercero', fechaInicio: '2027-05-01' });
    const lleno = await crearTaller({ nombre: 'Primero', cupo: 1, fechaInicio: '2027-03-01' });
    await inscribir(lleno.id, persona(1));
    await crearTaller({ nombre: 'Segundo', fechaInicio: '2027-04-01' });

    const res = await api().get('/api/talleres');
    expect(res.status).toBe(200);
    expect(res.body.data.map((t) => t.nombre)).toEqual(['Primero', 'Segundo', 'Tercero']);
    expect(res.body.data[0].lugaresDisponibles).toBe(0);
  });
});

describe('HU-03 · POST /api/talleres/:id/inscripciones (inscribir)', () => {
  it('inscribe a una persona con 201 y descuenta un lugar', async () => {
    const taller = await crearTaller({ cupo: 3 });
    const res = await inscribir(taller.id, persona(1));
    expect(res.status).toBe(201);
    expect(res.body.data.inscriptos).toEqual([{ nombre: 'Persona 1', email: 'persona1@mail.com' }]);
    expect(res.body.data.lugaresDisponibles).toBe(2);
  });

  it('acepta el último lugar (cupo exacto) y deja 0 lugares disponibles', async () => {
    const taller = await crearTaller({ cupo: 2 });
    await inscribir(taller.id, persona(1));
    const res = await inscribir(taller.id, persona(2));
    expect(res.status).toBe(201);
    expect(res.body.data.lugaresDisponibles).toBe(0);
    expect(res.body.data.inscriptos).toHaveLength(2);
  });

  it('rechaza con 409 TALLER_FULL cuando el cupo está completo', async () => {
    const taller = await crearTaller({ cupo: 1 });
    await inscribir(taller.id, persona(1));
    const res = await inscribir(taller.id, persona(2));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('TALLER_FULL');
    expect(res.body.error.message).toMatch(/cupo/i);
    const { body } = await api().get('/api/talleres');
    expect(body.data[0].inscriptos).toHaveLength(1);
  });

  it('rechaza con 409 ALREADY_ENROLLED el mismo email', async () => {
    const taller = await crearTaller();
    await inscribir(taller.id, persona(1));
    const res = await inscribir(taller.id, persona(2, { email: 'persona1@mail.com' }));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_ENROLLED');
  });

  it('trata como repetido un email con mayúsculas y espacios distintos', async () => {
    const taller = await crearTaller();
    await inscribir(taller.id, persona(1, { email: 'ana@mail.com' }));
    const res = await inscribir(taller.id, { nombre: 'Ana otra vez', email: '  ANA@Mail.COM ' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_ENROLLED');
  });

  it('guarda el email en minúsculas', async () => {
    const taller = await crearTaller();
    const res = await inscribir(taller.id, { nombre: 'Luz', email: 'LUZ@Mail.com' });
    expect(res.status).toBe(201);
    expect(res.body.data.inscriptos[0].email).toBe('luz@mail.com');
  });

  it('permite el mismo email en talleres distintos', async () => {
    const a = await crearTaller({ nombre: 'A' });
    const b = await crearTaller({ nombre: 'B' });
    expect((await inscribir(a.id, persona(1))).status).toBe(201);
    expect((await inscribir(b.id, persona(1))).status).toBe(201);
  });

  it('responde 404 TALLER_NOT_FOUND si el taller no existe', async () => {
    const res = await inscribir(ID_INEXISTENTE, persona(1));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TALLER_NOT_FOUND');
  });

  it('responde 400 INVALID_ID si el id tiene formato inválido', async () => {
    const res = await inscribir('abc', persona(1));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_ID');
  });

  it.each([
    ['nombre vacío', { nombre: ' ', email: 'a@mail.com' }, 'nombre'],
    ['email vacío', { nombre: 'Ana', email: '' }, 'email'],
    ['email sin arroba', { nombre: 'Ana', email: 'ana.mail.com' }, 'email'],
    ['email sin dominio', { nombre: 'Ana', email: 'ana@' }, 'email'],
    ['cuerpo vacío', {}, 'nombre'],
  ])('responde 400 VALIDATION_ERROR: %s', async (_caso, body, campo) => {
    const taller = await crearTaller();
    const res = await inscribir(taller.id, body);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.field)).toContain(campo);
  });

  it('con pedidos simultáneos nunca supera el cupo', async () => {
    const taller = await crearTaller({ cupo: 2 });
    const respuestas = await Promise.all([1, 2, 3, 4, 5, 6].map((n) => inscribir(taller.id, persona(n))));
    const exitosas = respuestas.filter((r) => r.status === 201);
    const rechazadas = respuestas.filter((r) => r.status === 409);
    expect(exitosas).toHaveLength(2);
    expect(rechazadas).toHaveLength(4);
    const { body } = await api().get('/api/talleres');
    expect(body.data[0].inscriptos).toHaveLength(2);
  });
});

describe('HU-04 · DELETE /api/talleres/:id/inscripciones/:email (baja)', () => {
  it('da de baja con 200, saca a la persona y libera el cupo', async () => {
    const taller = await crearTaller({ cupo: 2 });
    await inscribir(taller.id, persona(1));
    await inscribir(taller.id, persona(2));

    const res = await darDeBaja(taller.id, 'persona1@mail.com');
    expect(res.status).toBe(200);
    expect(res.body.data.inscriptos.map((i) => i.email)).toEqual(['persona2@mail.com']);
    expect(res.body.data.lugaresDisponibles).toBe(1);
  });

  it('el lugar liberado se puede volver a ocupar en un taller que estaba lleno', async () => {
    const taller = await crearTaller({ cupo: 1 });
    await inscribir(taller.id, persona(1));
    expect((await inscribir(taller.id, persona(2))).status).toBe(409);

    await darDeBaja(taller.id, 'persona1@mail.com');
    const res = await inscribir(taller.id, persona(2));
    expect(res.status).toBe(201);
  });

  it('encuentra a la persona aunque el email venga con otras mayúsculas', async () => {
    const taller = await crearTaller();
    await inscribir(taller.id, persona(1, { email: 'ana@mail.com' }));
    const res = await darDeBaja(taller.id, 'ANA@MAIL.COM');
    expect(res.status).toBe(200);
    expect(res.body.data.inscriptos).toHaveLength(0);
  });

  it('responde 404 ENROLLMENT_NOT_FOUND si la persona no estaba inscripta', async () => {
    const taller = await crearTaller();
    const res = await darDeBaja(taller.id, 'nadie@mail.com');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('ENROLLMENT_NOT_FOUND');
  });

  it('una segunda baja de la misma persona responde 404', async () => {
    const taller = await crearTaller();
    await inscribir(taller.id, persona(1));
    expect((await darDeBaja(taller.id, 'persona1@mail.com')).status).toBe(200);
    expect((await darDeBaja(taller.id, 'persona1@mail.com')).status).toBe(404);
  });

  it('responde 404 TALLER_NOT_FOUND si el taller no existe', async () => {
    const res = await darDeBaja(ID_INEXISTENTE, 'ana@mail.com');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TALLER_NOT_FOUND');
  });

  it('responde 400 INVALID_ID si el id tiene formato inválido', async () => {
    const res = await darDeBaja('123', 'ana@mail.com');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_ID');
  });
});

describe('HU-05 · GET /api/talleres/disponibles (con cupo)', () => {
  it('devuelve lista vacía si no hay talleres', async () => {
    const res = await api().get('/api/talleres/disponibles');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [] });
  });

  it('lista solo los talleres con lugares libres e indica cuántos quedan', async () => {
    const libre = await crearTaller({ nombre: 'Libre', cupo: 5 });
    const parcial = await crearTaller({ nombre: 'Parcial', cupo: 3 });
    const lleno = await crearTaller({ nombre: 'Lleno', cupo: 1 });
    await inscribir(parcial.id, persona(1));
    await inscribir(lleno.id, persona(2));

    const res = await api().get('/api/talleres/disponibles');
    expect(res.status).toBe(200);
    const porNombre = Object.fromEntries(res.body.data.map((t) => [t.nombre, t.lugaresDisponibles]));
    expect(porNombre).toEqual({ Libre: 5, Parcial: 2 });
    expect(res.body.data.map((t) => t.id)).not.toContain(lleno.id);
    expect(res.body.data.map((t) => t.id)).toContain(libre.id);
  });

  it('un taller lleno vuelve a aparecer cuando alguien se da de baja', async () => {
    const taller = await crearTaller({ cupo: 1 });
    await inscribir(taller.id, persona(1));
    expect((await api().get('/api/talleres/disponibles')).body.data).toHaveLength(0);

    await darDeBaja(taller.id, 'persona1@mail.com');
    const res = await api().get('/api/talleres/disponibles');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].lugaresDisponibles).toBe(1);
  });
});

describe('HU-06 · formato único de errores', () => {
  it('una ruta inexistente responde 404 con el mismo formato', async () => {
    const res = await api().get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: 'ROUTE_NOT_FOUND', message: expect.any(String) } });
  });

  it('un JSON mal formado responde 400 INVALID_JSON', async () => {
    const res = await api().post('/api/talleres').set('Content-Type', 'application/json').send('{"nombre": ');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('GET /api/health informa el estado de la base', async () => {
    const res = await api().get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { status: 'ok', db: 'connected' } });
  });
});
