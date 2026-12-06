import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TallerForm from '../components/TallerForm.jsx';

describe('TallerForm', () => {
  it('con el formulario vacío muestra errores y NO llama a la API', async () => {
    const onCrear = vi.fn();
    render(<TallerForm onCrear={onCrear} />);
    await userEvent.click(screen.getByRole('button', { name: 'Crear taller' }));
    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El cupo debe ser un número entero mayor o igual a 1.')).toBeInTheDocument();
    expect(screen.getByText('La fecha de inicio es obligatoria.')).toBeInTheDocument();
    expect(onCrear).not.toHaveBeenCalled();
  });

  it('rechaza un cupo decimal o cero', async () => {
    const onCrear = vi.fn();
    render(<TallerForm onCrear={onCrear} />);
    await userEvent.type(screen.getByLabelText('Nombre del taller'), 'Yoga');
    await userEvent.type(screen.getByLabelText('Cupo'), '0');
    fireEvent.change(screen.getByLabelText('Fecha de inicio'), { target: { value: '2027-03-01' } });
    await userEvent.click(screen.getByRole('button', { name: 'Crear taller' }));
    expect(screen.getByText(/El cupo debe ser un número entero/)).toBeInTheDocument();
    expect(onCrear).not.toHaveBeenCalled();
  });

  it('con datos válidos envía el cupo como número y confirma', async () => {
    const onCrear = vi.fn().mockResolvedValue();
    render(<TallerForm onCrear={onCrear} />);
    await userEvent.type(screen.getByLabelText('Nombre del taller'), '  Yoga ');
    await userEvent.type(screen.getByLabelText('Descripción'), 'Suave');
    await userEvent.type(screen.getByLabelText('Cupo'), '12');
    fireEvent.change(screen.getByLabelText('Fecha de inicio'), { target: { value: '2027-03-01' } });
    await userEvent.click(screen.getByRole('button', { name: 'Crear taller' }));
    expect(onCrear).toHaveBeenCalledWith({ nombre: 'Yoga', descripcion: 'Suave', cupo: 12, fechaInicio: '2027-03-01' });
    expect(await screen.findByText('Taller creado.')).toBeInTheDocument();
  });

  it('muestra el error de la API si la creación falla', async () => {
    const onCrear = vi.fn().mockRejectedValue(new Error('Los datos enviados no son válidos.'));
    render(<TallerForm onCrear={onCrear} />);
    await userEvent.type(screen.getByLabelText('Nombre del taller'), 'Yoga');
    await userEvent.type(screen.getByLabelText('Cupo'), '5');
    fireEvent.change(screen.getByLabelText('Fecha de inicio'), { target: { value: '2027-03-01' } });
    await userEvent.click(screen.getByRole('button', { name: 'Crear taller' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Los datos enviados no son válidos.');
  });
});
