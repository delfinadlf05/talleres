import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import routes from './routes/index.js';
import notFound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';

export function createApp() {
  const app = express();
 const origins = env.corsOrigins.length > 0
  ? env.corsOrigins
  : ['http://localhost:5173', 'https://vercel.app'];
app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();
