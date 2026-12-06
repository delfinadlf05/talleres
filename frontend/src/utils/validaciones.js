// Mismas reglas que el backend (backend/src/validators/taller.validator.js).
// El backend nunca confía en esto: acá solo evita pedidos inútiles y muestra el error junto al campo.
export const LIMITES = { NOMBRE_TALLER_MAX: 80, DESCRIPCION_MAX: 500, NOMBRE_PERSONA_MAX: 80, EMAIL_MAX: 254 };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarInscripcion({ nombre = '', email = '' }) {
  const errores = {};
  const n = nombre.trim();
  const e = email.trim();
  if (!n) errores.nombre = 'El nombre es obligatorio.';
  else if (n.length > LIMITES.NOMBRE_PERSONA_MAX)
    errores.nombre = `El nombre admite hasta ${LIMITES.NOMBRE_PERSONA_MAX} caracteres.`;
  if (!e) errores.email = 'El email es obligatorio.';
  else if (e.length > LIMITES.EMAIL_MAX || !EMAIL_REGEX.test(e)) errores.email = 'El email no tiene un formato válido.';
  return errores;
}

export function validarTaller({ nombre = '', descripcion = '', cupo = '', fechaInicio = '' }) {
  const errores = {};
  const n = nombre.trim();
  if (!n) errores.nombre = 'El nombre es obligatorio.';
  else if (n.length > LIMITES.NOMBRE_TALLER_MAX)
    errores.nombre = `El nombre admite hasta ${LIMITES.NOMBRE_TALLER_MAX} caracteres.`;

  if (descripcion.trim().length > LIMITES.DESCRIPCION_MAX)
    errores.descripcion = `La descripción admite hasta ${LIMITES.DESCRIPCION_MAX} caracteres.`;

  const cupoNumero = Number(cupo);
  if (String(cupo).trim() === '' || !Number.isInteger(cupoNumero) || cupoNumero < 1)
    errores.cupo = 'El cupo debe ser un número entero mayor o igual a 1.';

  if (!fechaInicio || Number.isNaN(new Date(fechaInicio).getTime()))
    errores.fechaInicio = 'La fecha de inicio es obligatoria.';

  return errores;
}
