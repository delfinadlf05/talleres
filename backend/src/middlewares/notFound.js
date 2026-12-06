import AppError from '../utils/AppError.js';

export default function notFound(req, res, next) {
  next(new AppError(404, 'ROUTE_NOT_FOUND', 'La ruta solicitada no existe.'));
}
