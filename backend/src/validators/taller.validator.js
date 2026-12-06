// Validación y normalización de la entrada. Funciones puras: no tocan la base ni req/res.
export const LIMITES = {
  NOMBRE_TALLER_MAX: 80,
  DESCRIPCION_MAX: 500,
  NOMBRE_PERSONA_MAX: 80,
  EMAIL_MAX: 254,
  CUPO_MAX: 500,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_REGEX = /^[a-f\d]{24}$/i;

export const esIdValido = (id) => typeof id === 'string' && ID_REGEX.test(id);

export const normalizarEmail = (email) => String(email ?? '').trim().toLowerCase();

const comoObjeto = (body) => (body && typeof body === 'object' && !Array.isArray(body) ? body : {});

export function validarTaller(body) {
  const b = comoObjeto(body);
  const errors = [];

  const nombre = typeof b.nombre === 'string' ? b.nombre.trim() : '';
  if (!nombre) errors.push({ field: 'nombre', message: 'El nombre es obligatorio.' });
  else if (nombre.length > LIMITES.NOMBRE_TALLER_MAX)
    errors.push({ field: 'nombre', message: `El nombre admite hasta ${LIMITES.NOMBRE_TALLER_MAX} caracteres.` });

  let descripcion = '';
  if (b.descripcion !== undefined && b.descripcion !== null) {
    if (typeof b.descripcion !== 'string') {
      errors.push({ field: 'descripcion', message: 'La descripción debe ser texto.' });
    } else {
      descripcion = b.descripcion.trim();
      if (descripcion.length > LIMITES.DESCRIPCION_MAX)
        errors.push({ field: 'descripcion', message: `La descripción admite hasta ${LIMITES.DESCRIPCION_MAX} caracteres.` });
    }
  }

   if (!Number.isInteger(b.cupo) || b.cupo < 1 || b.cupo > LIMITES.CUPO_MAX)
    errors.push({ field: 'cupo', message: `El cupo debe ser un número entero entre 1 y ${LIMITES.CUPO_MAX}.` });


  const fecha = typeof b.fechaInicio === 'string' && b.fechaInicio.trim() ? new Date(b.fechaInicio) : null;
  if (!fecha || Number.isNaN(fecha.getTime()))
    errors.push({ field: 'fechaInicio', message: 'La fecha de inicio es obligatoria y debe ser una fecha válida.' });

  return { errors, value: { nombre, descripcion, cupo: b.cupo, fechaInicio: fecha } };
}

export function validarInscripcion(body) {
  const b = comoObjeto(body);
  const errors = [];

  const nombre = typeof b.nombre === 'string' ? b.nombre.trim() : '';
  if (!nombre) errors.push({ field: 'nombre', message: 'El nombre es obligatorio.' });
  else if (nombre.length > LIMITES.NOMBRE_PERSONA_MAX)
    errors.push({ field: 'nombre', message: `El nombre admite hasta ${LIMITES.NOMBRE_PERSONA_MAX} caracteres.` });

  const email = typeof b.email === 'string' ? normalizarEmail(b.email) : '';
  if (!email) errors.push({ field: 'email', message: 'El email es obligatorio.' });
  else if (email.length > LIMITES.EMAIL_MAX || !EMAIL_REGEX.test(email))
    errors.push({ field: 'email', message: 'El email no tiene un formato válido.' });

  return { errors, value: { nombre, email } };
}
