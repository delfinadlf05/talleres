import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

// El servidor levanta aunque MongoDB no esté disponible: /api/health informa db: "disconnected".
app.listen(env.port, () => console.log(`API escuchando en el puerto ${env.port}`));

connectDB()
  .then(() => console.log('MongoDB conectado'))
  .catch((error) => console.error('No se pudo conectar a MongoDB:', error.message));
