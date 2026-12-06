import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TalleresPage from '../pages/TalleresPage.jsx';
import * as api from '../services/api.js';
import { conInscriptos, tallerBase } from './fixtures.js';

// Los tests de componentes nunca llaman al backend real: se simula services/api.js.
vi.mock('../services/api.js');

const ana = { nombre: 'Ana', email: 'ana@mail.com' };

beforeEach(() => {
  vi.resetAllMocks();
});

describe('TalleresPage', () => {
  it('carga y muestra los talleres desde la API', async () => {
    api.listarTalleres.mockResolvedValue([tallerBase()]);
    render(<TalleresPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando talleres');
    expect(await screen.findByRole('heading', { name: 'Cerámica inicial' })).toBeInTheDocument();
    expect(screen.getByText('Quedan 3 de 3 lugares')).toBeInTheDocument();
    expect(screen.getByText('Inicio: 1 de marzo de 2027')).toBeInTheDocument();
  });

  it('muestra el error si la API falla y permite reintentar', async () => {
    api.listarTalleres.mockRejectedValueOnce(new Error('No se pudo conectar con el servidor.')).mockResolvedValue([tallerBase()]);
    render(<TalleresPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor.');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Cerámica inicial' })).toBeInTheDocument();
  });

  it('inscribe a una persona y actualiza los lugares disponibles', async () => {
    api.listarTalleres.mockResolvedValueOnce([tallerBase()]).mockResolvedValue([conInscriptos([ana])]);
    api.inscribirPersona.mockResolvedValue(conInscriptos([ana]));
    render(<TalleresPage />);

    const form = await screen.findByRole('form', { name: 'Inscribirse a Cerámica inicial' });
    await userEvent.type(within(form).getByLabelText('Nombre'), 'Ana');
    await userEvent.type(within(form).getByLabelText('Email'), 'ana@mail.com');
    await userEvent.click(within(form).getByRole('button', { name: 'Inscribir' }));

    expect(api.inscribirPersona).toHaveBeenCalledWith(tallerBase().id, ana);
    expect(await screen.findByText('Quedan 2 de 3 lugares')).toBeInTheDocument();
    expect(screen.getByText('Ana')).toBeInTheDocument();
  });

  it('muestra el motivo cuando la inscripción es rechazada (email repetido)', async () => {
    api.listarTalleres.mockResolvedValue([conInscriptos([ana])]);
    api.inscribirPersona.mockRejectedValue(new Error('Esa persona ya está inscripta en este taller.'));
    render(<TalleresPage />);

    const form = await screen.findByRole('form', { name: 'Inscribirse a Cerámica inicial' });
    await userEvent.type(within(form).getByLabelText('Nombre'), 'Ana');
    await userEvent.type(within(form).getByLabelText('Email'), 'ANA@mail.com');
    await userEvent.click(within(form).getByRole('button', { name: 'Inscribir' }));

    expect(await within(form).findByRole('alert')).toHaveTextContent('Esa persona ya está inscripta en este taller.');
  });

  it('da de baja a una persona solo si se confirma', async () => {
    api.listarTalleres.mockResolvedValueOnce([conInscriptos([ana])]).mockResolvedValue([tallerBase()]);
    api.darDeBajaPersona.mockResolvedValue(tallerBase());
    const confirmar = vi.spyOn(window, 'confirm');
    render(<TalleresPage />);

    const botonBaja = await screen.findByRole('button', { name: 'Dar de baja a Ana de Cerámica inicial' });

    confirmar.mockReturnValueOnce(false);
    await userEvent.click(botonBaja);
    expect(api.darDeBajaPersona).not.toHaveBeenCalled();

    confirmar.mockReturnValueOnce(true);
    await userEvent.click(botonBaja);
    expect(api.darDeBajaPersona).toHaveBeenCalledWith(tallerBase().id, 'ana@mail.com');
    expect(await screen.findByText('Quedan 3 de 3 lugares')).toBeInTheDocument();
    expect(screen.queryByText('Ana')).not.toBeInTheDocument();
  });

  it('muestra el error de la baja (404) junto al taller', async () => {
    api.listarTalleres.mockResolvedValue([conInscriptos([ana])]);
    api.darDeBajaPersona.mockRejectedValue(new Error('Esa persona no está inscripta en este taller.'));
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<TalleresPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Dar de baja a Ana de Cerámica inicial' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Esa persona no está inscripta en este taller.');
  });

  it('el filtro "solo con cupo" consulta /disponibles y muestra los lugares que quedan', async () => {
    api.listarTalleres.mockResolvedValue([tallerBase({ nombre: 'Lleno', lugaresDisponibles: 0, cupo: 1 }), tallerBase({ id: 'b'.repeat(24), nombre: 'Con lugar' })]);
    api.listarDisponibles.mockResolvedValue([tallerBase({ id: 'b'.repeat(24), nombre: 'Con lugar', cupo: 5, lugaresDisponibles: 4 })]);
    render(<TalleresPage />);
    await screen.findByRole('heading', { name: 'Lleno' });

    await userEvent.click(screen.getByRole('checkbox', { name: /solo talleres con cupo disponible/i }));

    await waitFor(() => expect(api.listarDisponibles).toHaveBeenCalled());
    expect(await screen.findByText('Quedan 4 de 5 lugares')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Lleno' })).not.toBeInTheDocument();
  });

  it('crear un taller lo agrega a la lista', async () => {
    api.listarTalleres.mockResolvedValueOnce([]).mockResolvedValue([tallerBase({ nombre: 'Yoga', cupo: 12, lugaresDisponibles: 12 })]);
    api.crearTaller.mockResolvedValue(tallerBase());
    render(<TalleresPage />);
    expect(await screen.findByText(/Todavía no hay talleres/)).toBeInTheDocument();

    const form = screen.getByRole('form', { name: 'Crear taller' });
    await userEvent.type(within(form).getByLabelText('Nombre del taller'), 'Yoga');
    await userEvent.type(within(form).getByLabelText('Cupo'), '12');
    fireEvent.change(within(form).getByLabelText('Fecha de inicio'), { target: { value: '2027-03-01' } });
    await userEvent.click(within(form).getByRole('button', { name: 'Crear taller' }));

    expect(await screen.findByRole('heading', { name: 'Yoga' })).toBeInTheDocument();
    expect(api.crearTaller).toHaveBeenCalledWith({ nombre: 'Yoga', descripcion: '', cupo: 12, fechaInicio: '2027-03-01' });
  });
});
