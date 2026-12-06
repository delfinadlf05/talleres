import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT) || 3000,
  get mongodbUri() {
    return process.env.MONGODB_URI;
  },
  // Lista de orígenes permitidos. Si no hay ninguno configurado, CORS queda deshabilitado.
  get corsOrigins() {
    return (process.env.CORS_ORIGIN ?? '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  },
};
