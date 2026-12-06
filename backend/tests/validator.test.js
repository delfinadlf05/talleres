import { describe, expect, it } from 'vitest';
import { esIdValido, normalizarEmail, validarInscripcion, validarTaller } from '../src/validators/taller.validator.js';

describe('validarInscripcion', () => {
  it('normaliza el email (trim y minúsculas) y recorta el nombre', () => {
    const { errors, value } = validarInscripcion({ nombre: '  Ana ', email: '  ANA@Mail.com ' });
    expect(errors).toEqual([]);
    expect(value).toEqual({ nombre: 'Ana', email: 'ana@mail.com' });
  });

  it('informa un error por campo inválido', () => {
    const { errors } = validarInscripcion({ nombre: '', email: 'x' });
    expect(errors.map((e) => e.field)).toEqual(['nombre', 'email']);
  });

  it('tolera cuerpos que no son objetos', () => {
    expect(validarInscripcion(undefined).errors).toHaveLength(2);
    expect(validarInscripcion([]).errors).toHaveLength(2);
    expect(validarInscripcion('texto').errors).toHaveLength(2);
  });
});

describe('validarTaller', () => {
  const base = { nombre: 'Yoga', cupo: 10, fechaInicio: '2027-03-01' };

  it('acepta los datos mínimos y deja la descripción vacía', () => {
    const { errors, value } = validarTaller(base);
    expect(errors).toEqual([]);
    expect(value.descripcion).toBe('');
    expect(value.fechaInicio).toBeInstanceOf(Date);
  });

  it('el límite de 80 caracteres del nombre se mide sin los espacios de los extremos', () => {
    expect(validarTaller({ ...base, nombre: ` ${'a'.repeat(80)} ` }).errors).toEqual([]);
    expect(validarTaller({ ...base, nombre: 'a'.repeat(81) }).errors).toHaveLength(1);
  });

  it('rechaza una descripción que no es texto', () => {
    expect(validarTaller({ ...base, descripcion: 5 }).errors.map((e) => e.field)).toEqual(['descripcion']);
  });
});

describe('helpers', () => {
  it('esIdValido solo acepta 24 caracteres hexadecimales', () => {
    expect(esIdValido('64b7f0c2a1b2c3d4e5f60718')).toBe(true);
    expect(esIdValido('64b7f0c2a1b2c3d4e5f6071')).toBe(false);
    expect(esIdValido('zzzzzzzzzzzzzzzzzzzzzzzz')).toBe(false);
    expect(esIdValido(undefined)).toBe(false);
  });

  it('normalizarEmail recorta y pasa a minúsculas', () => {
    expect(normalizarEmail('  Hola@MAIL.com ')).toBe('hola@mail.com');
  });
});
