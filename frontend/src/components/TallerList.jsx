import TallerCard from './TallerCard.jsx';

export default function TallerList({ talleres, cargando, error, soloConCupo, onReintentar, onInscribir, onDarDeBaja }) {
  if (cargando) return <p role="status">Cargando talleres…</p>;

  if (error)
    return (
      <div role="alert" className="mensaje-error">
        <p>{error}</p>
        <button type="button" onClick={onReintentar}>
          Reintentar
        </button>
      </div>
    );

  if (talleres.length === 0)
    return (
      <p className="vacio">
        {soloConCupo ? 'No hay talleres con cupo disponible por ahora.' : 'Todavía no hay talleres. ¡Creá el primero!'}
      </p>
    );

  return (
    <div className="lista">
      {talleres.map((taller) => (
        <TallerCard key={taller.id} taller={taller} onInscribir={onInscribir} onDarDeBaja={onDarDeBaja} />
      ))}
    </div>
  );
}
