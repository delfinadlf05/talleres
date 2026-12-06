import mongoose from 'mongoose';
import { env } from './env.js';

// La promesa de conexión se guarda en globalThis para reutilizarla entre invocaciones serverless.
const cache = (globalThis.__mongooseCache ??= { promise: null });

export async function connectDB(uri = env.mongodbUri) {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!uri) throw new Error('Falta la variable de entorno MONGODB_URI');

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 5000 })
      .catch((error) => {
        cache.promise = null; // permite reintentar en el próximo pedido
        throw error;
      });
  }
  await cache.promise;
  return mongoose.connection;
}

export function dbStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
