import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';

let mongod;

// Los tests usan SIEMPRE una base en memoria: nunca la base de desarrollo ni la de Atlas.
export async function iniciarBaseDeTests() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}

export async function detenerBaseDeTests() {
  await mongoose.disconnect();
  await mongod?.stop();
}

export async function vaciarBase() {
  await mongoose.connection.db.dropDatabase();
}

export const ID_INEXISTENTE = '64b7f0c2a1b2c3d4e5f60718';

export const datosTaller = (overrides = {}) => ({
  nombre: 'Cerámica inicial',
  descripcion: 'Modelado y esmaltado básico',
  cupo: 3,
  fechaInicio: '2027-03-01',
  ...overrides,
});

export const api = () => request(app);

export async function crearTaller(overrides = {}) {
  const res = await api().post('/api/talleres').send(datosTaller(overrides));
  return res.body.data;
}

export const inscribir = (tallerId, body) => api().post(`/api/talleres/${tallerId}/inscripciones`).send(body);

export const darDeBaja = (tallerId, email) =>
  api().delete(`/api/talleres/${tallerId}/inscripciones/${encodeURIComponent(email)}`);

export const persona = (n = 1, overrides = {}) => ({ nombre: `Persona ${n}`, email: `persona${n}@mail.com`, ...overrides });
