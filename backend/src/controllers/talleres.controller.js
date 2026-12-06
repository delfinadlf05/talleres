// Lee la request, valida, llama al service y arma la respuesta HTTP.
import * as service from '../services/talleres.service.js';
import { normalizarEmail, validarInscripcion, validarTaller } from '../validators/taller.validator.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const exigirValido = (errors) => {
  if (errors.length > 0) throw new AppError(400, 'VALIDATION_ERROR', 'Los datos enviados no son válidos.', errors);
};

export const crear = asyncHandler(async (req, res) => {
  const { errors, value } = validarTaller(req.body);
  exigirValido(errors);
  res.status(201).json({ data: await service.crearTaller(value) });
});

export const listar = asyncHandler(async (req, res) => {
  res.status(200).json({ data: await service.listarTalleres() });
});

export const listarConCupo = asyncHandler(async (req, res) => {
  res.status(200).json({ data: await service.listarTalleresConCupo() });
});

export const inscribir = asyncHandler(async (req, res) => {
  const { errors, value } = validarInscripcion(req.body);
  exigirValido(errors);
  res.status(201).json({ data: await service.inscribirPersona(req.params.id, value) });
});

export const darDeBaja = asyncHandler(async (req, res) => {
  const email = normalizarEmail(req.params.email);
  res.status(200).json({ data: await service.darDeBajaPersona(req.params.id, email) });
});
