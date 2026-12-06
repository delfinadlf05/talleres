import { Router } from 'express';
import { dbStatus } from '../config/db.js';
import ensureDb from '../middlewares/ensureDb.js';
import talleresRoutes from './talleres.routes.js';

const router = Router();

// Health no exige base: informa db: "connected" | "disconnected".
router.get('/health', (req, res) => {
  res.status(200).json({ data: { status: 'ok', db: dbStatus() } });
});

router.use(ensureDb);
router.use('/talleres', talleresRoutes);

export default router;
