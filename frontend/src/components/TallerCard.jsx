import { useState } from 'react';
import InscripcionForm from './InscripcionForm.jsx';

// UTC: la fecha se guarda como medianoche UTC; sin esto, en Argentina se vería un día antes.
const formatearFecha = (iso) =>
  new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function TallerCard({ taller, onInscribir, onDarDeBaja }) {
  const [errorBaja, setErrorBaja] = useState(null);
  const sinCupo = taller.lugaresDisponibles === 0;

  const darDeBaja = async (persona) => {
    setErrorBaja(null);
    if (!window.confirm(`¿Dar de baja a ${persona.nombre} de "${taller.nombre}"?`)) return;
    try {
      await onDarDeBaja(taller.id, persona.email);
    } catch (err) {
      setErrorBaja(err.message);
    }
  };

  return (
    <article className="tarjeta taller" aria-labelledby={`taller-${taller.id}`}>
      <header>
        <h3 id={`taller-${taller.id}`}>{taller.nombre}</h3>
        <span className={sinCupo ? 'insignia insignia-llena' : 'insignia'}>
          {sinCupo ? 'Sin cupo' : `Quedan ${taller.lugaresDisponibles} de ${taller.cupo} lugares`}
        </span>
      </header>
      {taller.descripcion && <p>{taller.descripcion}</p>}
      <p className="detalle">Inicio: {formatearFecha(taller.fechaInicio)}</p>

      <h4>Inscriptos ({taller.inscriptos.length})</h4>
      {taller.inscriptos.length === 0 ? (
        <p className="detalle">Todavía no hay personas inscriptas.</p>
      ) : (
        <ul className="inscriptos" aria-label={`Inscriptos en ${taller.nombre}`}>
          {taller.inscriptos.map((persona) => (
            <li key={persona.email}>
              <span>
                {persona.nombre} <span className="detalle">({persona.email})</span>
              </span>
              <button
                type="button"
                className="secundario"
                aria-label={`Dar de baja a ${persona.nombre} de ${taller.nombre}`}
                onClick={() => darDeBaja(persona)}
              >
                Dar de baja
              </button>
            </li>
          ))}
        </ul>
      )}
      {errorBaja && (
        <p role="alert" className="mensaje-error">
          {errorBaja}
        </p>
      )}

      {sinCupo ? (
        <p className="detalle">No quedan lugares. Si alguien se da de baja, se libera un cupo.</p>
      ) : (
        <InscripcionForm taller={taller} onInscribir={(datos) => onInscribir(taller.id, datos)} />
      )}
    </article>
  );
}
