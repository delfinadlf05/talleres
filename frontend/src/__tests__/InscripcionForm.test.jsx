import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import InscripcionForm from '../components/InscripcionForm.jsx';
import { tallerBase } from './fixtures.js';

const llenar = async (nombre, email) => {
  if (nombre) await userEvent.type(screen.getByLabelText('Nombre'), nombre);
  if (email) await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
};

describe('InscripcionForm', () => {
  it('con datos inválidos muestra los errores y NO llama a la API', async () => {
    const onInscribir = vi.fn();
    render(<InscripcionForm taller={tallerBase()} onInscribir={onInscribir} />);
    await llenar('', 'no-es-un-email');
    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El email no tiene un formato válido.')).toBeInTheDocument();
    expect(onInscribir).not.toHaveBeenCalled();
  });

  it('con datos válidos llama a onInscribir con los valores recortados y confirma', async () => {
    const onInscribir = vi.fn().mockResolvedValue();
    render(<InscripcionForm taller={tallerBase()} onInscribir={onInscribir} />);
    await llenar('  Ana  ', 'ana@mail.com');
    expect(onInscribir).toHaveBeenCalledWith({ nombre: 'Ana', email: 'ana@mail.com' });
    expect(await screen.findByText('Inscripción realizada.')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
  });

  it('muestra el mensaje de error que devuelve la API (por ejemplo, cupo completo)', async () => {
    const onInscribir = vi.fn().mockRejectedValue(new Error('El taller no tiene cupo disponible.'));
    render(<InscripcionForm taller={tallerBase()} onInscribir={onInscribir} />);
    await llenar('Ana', 'ana@mail.com');
    expect(await screen.findByRole('alert')).toHaveTextContent('El taller no tiene cupo disponible.');
    expect(screen.queryByText('Inscripción realizada.')).not.toBeInTheDocument();
  });
});
