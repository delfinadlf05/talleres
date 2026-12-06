import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TallerList from '../components/TallerList.jsx';
import { conInscriptos, tallerBase } from './fixtures.js';

const props = (overrides = {}) => ({
  talleres: [],
  cargando: false,
  error: null,
  soloConCupo: false,
  onReintentar: vi.fn(),
  onInscribir: vi.fn(),
  onDarDeBaja: vi.fn(),
  ...overrides,
});

describe('TallerList', () => {
  it('muestra el indicador de carga', () => {
    render(<TallerList {...props({ cargando: true })} />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando talleres');
  });

  it('muestra el mensaje de lista vacía', () => {
    render(<TallerList {...props()} />);
    expect(screen.getByText(/Todavía no hay talleres/)).toBeInTheDocument();
  });

  it('muestra un mensaje de vacío distinto cuando el filtro de cupo está activo', () => {
    render(<TallerList {...props({ soloConCupo: true })} />);
    expect(screen.getByText(/No hay talleres con cupo disponible/)).toBeInTheDocument();
  });

  it('muestra el error legible y permite reintentar', async () => {
    const onReintentar = vi.fn();
    render(<TallerList {...props({ error: 'No se pudo conectar con el servidor.', onReintentar })} />);
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor.');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onReintentar).toHaveBeenCalledTimes(1);
  });

  it('muestra cada taller con cuántos lugares quedan', () => {
    const talleres = [
      tallerBase({ id: 'a'.repeat(24), nombre: 'Yoga', cupo: 10, lugaresDisponibles: 10 }),
      conInscriptos([{ nombre: 'Ana', email: 'ana@mail.com' }], { id: 'b'.repeat(24), nombre: 'Cerámica', cupo: 3 }),
    ];
    render(<TallerList {...props({ talleres })} />);
    expect(screen.getByRole('heading', { name: 'Yoga' })).toBeInTheDocument();
    expect(screen.getByText('Quedan 10 de 10 lugares')).toBeInTheDocument();
    expect(screen.getByText('Quedan 2 de 3 lugares')).toBeInTheDocument();
  });

  it('un taller lleno muestra "Sin cupo" y no ofrece el formulario de inscripción', () => {
    const lleno = conInscriptos([{ nombre: 'Ana', email: 'ana@mail.com' }], { cupo: 1, nombre: 'Lleno' });
    render(<TallerList {...props({ talleres: [lleno] })} />);
    expect(screen.getByText('Sin cupo')).toBeInTheDocument();
    expect(screen.queryByRole('form', { name: /Inscribirse a Lleno/ })).not.toBeInTheDocument();
  });
});
