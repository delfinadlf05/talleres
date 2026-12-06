import AppError from '../utils/AppError.js';

// Único lugar donde se arman las respuestas de error: { error: { code, message, details? } }.
// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    const error = { code: err.code, message: err.message };
    if (err.details) error.details = err.details;
    return res.status(err.status).json({ error });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'El cuerpo de la petición no es un JSON válido.' } });
  }
  // Error inesperado: se registra el mensaje en el servidor y no se expone nada interno.
  console.error('Error inesperado:', err.message);
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Ocurrió un error interno. Intentá de nuevo más tarde.' } });
}
