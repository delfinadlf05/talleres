import { useState } from 'react';
import Campo from './Campo.jsx';
import { validarTaller } from '../utils/validaciones.js';

const VACIO = { nombre: '', descripcion: '', cupo: '', fechaInicio: '' };

export default function TallerForm({ onCrear }) {
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [exito, setExito] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setExito(false);
    setErrorApi(null);
    const erroresNuevos = validarTaller(valores);
    setErrores(erroresNuevos);
    if (Object.keys(erroresNuevos).length > 0) return;

    setEnviando(true);
    try {
      await onCrear({
        nombre: valores.nombre.trim(),
        descripcion: valores.descripcion.trim(),
        cupo: Number(valores.cupo),
        fechaInicio: valores.fechaInicio,
      });
      setValores(VACIO);
      setExito(true);
    } catch (err) {
      setErrorApi(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="tarjeta" onSubmit={enviar} noValidate aria-label="Crear taller">
      <h2>Crear taller</h2>
      <Campo etiqueta="Nombre del taller" value={valores.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
      <Campo
        etiqueta="Descripción"
        multilinea
        rows={2}
        value={valores.descripcion}
        onChange={cambiar('descripcion')}
        error={errores.descripcion}
      />
      <div className="fila">
        <Campo etiqueta="Cupo" type="number" min="1" value={valores.cupo} onChange={cambiar('cupo')} error={errores.cupo} />
        <Campo
          etiqueta="Fecha de inicio"
          type="date"
          value={valores.fechaInicio}
          onChange={cambiar('fechaInicio')}
          error={errores.fechaInicio}
        />
      </div>
      {errorApi && (
        <p role="alert" className="mensaje-error">
          {errorApi}
        </p>
      )}
      {exito && (
        <p role="status" className="mensaje-ok">
          Taller creado.
        </p>
      )}
      <button type="submit" disabled={enviando}>
        {enviando ? 'Creando…' : 'Crear taller'}
      </button>
    </form>
  );
}
