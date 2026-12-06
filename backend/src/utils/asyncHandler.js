// Express 4 no captura errores de funciones async: este wrapper los pasa al middleware de errores.
export default function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
