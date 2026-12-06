import { connectDB } from '../config/db.js';
import AppError from '../utils/AppError.js';

// En entornos serverless (Vercel) cada invocación puede arrancar "en frío":
// connectDB() reutiliza la conexión si ya existe y la crea si no.
export default async function ensureDb(req, res, next) {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('No se pudo conectar a MongoDB:', error.message);
    next(new AppError(503, 'DB_UNAVAILABLE', 'El servicio no está disponible en este momento. Intentá de nuevo en unos minutos.'));
  }
}
