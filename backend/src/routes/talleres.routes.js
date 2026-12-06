// Solo define rutas y las conecta con controllers. Sin lógica de negocio.
import { Router } from 'express';
import * as controller from '../controllers/talleres.controller.js';
import { esIdValido } from '../validators/taller.validator.js';
import AppError from '../utils/AppError.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  if (!esIdValido(id)) return next(new AppError(400, 'INVALID_ID', 'El id del taller no tiene un formato válido.'));
  return next();
});

router.get('/', controller.listar);
router.get('/disponibles', controller.listarConCupo); // antes de '/:id' para no confundirlo con un id
router.post('/', controller.crear);
router.post('/:id/inscripciones', controller.inscribir);
router.delete('/:id/inscripciones/:email', controller.darDeBaja);

export default router;
