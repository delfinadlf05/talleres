export const tallerBase = (overrides = {}) => ({
  id: '64b7f0c2a1b2c3d4e5f60718',
  nombre: 'Cerámica inicial',
  descripcion: 'Modelado y esmaltado básico',
  cupo: 3,
  inscriptos: [],
  lugaresDisponibles: 3,
  fechaInicio: '2027-03-01T00:00:00.000Z',
  ...overrides,
});

export const conInscriptos = (personas, overrides = {}) => {
  const cupo = overrides.cupo ?? 3;
  return tallerBase({ inscriptos: personas, lugaresDisponibles: cupo - personas.length, ...overrides });
};
