// Lógica de negocio y acceso a datos. No conoce req ni res.
import Taller from '../models/Taller.js';
import AppError from '../utils/AppError.js';

const HAY_CUPO = { $lt: [{ $size: '$inscriptos' }, '$cupo'] };

export function aDTO(taller) {
  const inscriptos = (taller.inscriptos ?? []).map(({ nombre, email }) => ({ nombre, email }));
  return {
    id: String(taller._id),
    nombre: taller.nombre,
    descripcion: taller.descripcion,
    cupo: taller.cupo,
    inscriptos,
    lugaresDisponibles: Math.max(taller.cupo - inscriptos.length, 0),
    fechaInicio: taller.fechaInicio,
    createdAt: taller.createdAt,
  };
}

export async function crearTaller(datos) {
  const taller = await Taller.create(datos);
  return aDTO(taller.toObject());
}

export async function listarTalleres() {
  const talleres = await Taller.find().sort({ fechaInicio: 1, _id: 1 }).lean();
  return talleres.map(aDTO);
}

// Endpoint de negocio 3: solo talleres con al menos un lugar libre.
export async function listarTalleresConCupo() {
  const talleres = await Taller.find({ $expr: HAY_CUPO }).sort({ fechaInicio: 1, _id: 1 }).lean();
  return talleres.map(aDTO);
}

// Endpoint de negocio 1: inscribir solo si hay cupo y el email no está repetido.
// La condición va dentro de la propia actualización para que sea atómica: dos pedidos
// simultáneos por el último lugar no pueden pasarse del cupo.
export async function inscribirPersona(tallerId, { nombre, email }) {
  const actualizado = await Taller.findOneAndUpdate(
    { _id: tallerId, 'inscriptos.email': { $ne: email }, $expr: HAY_CUPO },
    { $push: { inscriptos: { nombre, email } } },
    { new: true },
  ).lean();
  if (actualizado) return aDTO(actualizado);

  // No se pudo inscribir: averiguamos el motivo para responder con un error claro.
  const taller = await Taller.findById(tallerId).lean();
  if (!taller) throw new AppError(404, 'TALLER_NOT_FOUND', 'El taller no existe.');
  if (taller.inscriptos.some((i) => i.email === email))
    throw new AppError(409, 'ALREADY_ENROLLED', 'Esa persona ya está inscripta en este taller.');
  throw new AppError(409, 'TALLER_FULL', 'El taller no tiene cupo disponible.');
}

// Endpoint de negocio 2: dar de baja libera el cupo. Si no estaba inscripta, 404.
export async function darDeBajaPersona(tallerId, email) {
  const actualizado = await Taller.findOneAndUpdate(
    { _id: tallerId, 'inscriptos.email': email },
    { $pull: { inscriptos: { email } } },
    { new: true },
  ).lean();
  if (actualizado) return aDTO(actualizado);

  const existe = await Taller.exists({ _id: tallerId });
  if (!existe) throw new AppError(404, 'TALLER_NOT_FOUND', 'El taller no existe.');
  throw new AppError(404, 'ENROLLMENT_NOT_FOUND', 'Esa persona no está inscripta en este taller.');
}
