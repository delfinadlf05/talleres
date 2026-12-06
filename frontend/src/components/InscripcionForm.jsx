import { useState } from 'react';
import Campo from './Campo.jsx';
import { validarInscripcion } from '../utils/validaciones.js';

export default function InscripcionForm({ taller, onInscribir }) {
  const [valores, setValores] = useState({ nombre: '', email: '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [exito, setExito] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setExito(false);
    setErrorApi(null);
    const erroresNuevos = validarInscripcion(valores);
    setErrores(erroresNuevos);
    if (Object.keys(erroresNuevos).length > 0) return;

    setEnviando(true);
    try {
      await onInscribir({ nombre: valores.nombre.trim(), email: valores.email.trim() });
      setValores({ nombre: '', email: '' });
      setExito(true);
    } catch (err) {
      setErrorApi(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} noValidate aria-label={`Inscribirse a ${taller.nombre}`} className="inscripcion">
      <div className="fila">
        <Campo etiqueta="Nombre" value={valores.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
        <Campo etiqueta="Email" type="email" value={valores.email} onChange={cambiar('email')} error={errores.email} />
      </div>
      {errorApi && (
        <p role="alert" className="mensaje-error">
          {errorApi}
        </p>
      )}
      {exito && (
        <p role="status" className="mensaje-ok">
          Inscripción realizada.
        </p>
      )}
      <button type="submit" disabled={enviando}>
        {enviando ? 'Inscribiendo…' : 'Inscribir'}
      </button>
    </form>
  );
}
