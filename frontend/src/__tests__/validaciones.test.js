import { describe, expect, it } from 'vitest';
import { validarInscripcion, validarTaller } from '../utils/validaciones.js';

describe('validarInscripcion (misma regla que el backend)', () => {
  it('no informa errores con datos válidos', () => {
    expect(validarInscripcion({ nombre: 'Ana', email: 'ana@mail.com' })).toEqual({});
  });
  it('exige nombre y email', () => {
    expect(validarInscripcion({ nombre: '  ', email: '' })).toEqual({
      nombre: 'El nombre es obligatorio.',
      email: 'El email es obligatorio.',
    });
  });
  it('rechaza un email con formato inválido', () => {
    expect(validarInscripcion({ nombre: 'Ana', email: 'ana@' }).email).toMatch(/formato/);
  });
});

describe('validarTaller (misma regla que el backend)', () => {
  const valido = { nombre: 'Yoga', descripcion: '', cupo: '10', fechaInicio: '2027-03-01' };
  it('acepta datos válidos', () => {
    expect(validarTaller(valido)).toEqual({});
  });
  it.each([['0'], ['-1'], ['2.5'], ['']])('rechaza el cupo %j', (cupo) => {
    expect(validarTaller({ ...valido, cupo }).cupo).toBeDefined();
  });
  it('exige nombre y fecha', () => {
    const errores = validarTaller({ ...valido, nombre: ' ', fechaInicio: '' });
    expect(Object.keys(errores)).toEqual(['nombre', 'fechaInicio']);
  });
});
