import useTalleres from '../hooks/useTalleres.js';
import TallerForm from '../components/TallerForm.jsx';
import TallerList from '../components/TallerList.jsx';

export default function TalleresPage() {
  const { talleres, cargando, error, soloConCupo, setSoloConCupo, recargar, crear, inscribir, darDeBaja } = useTalleres();

  return (
    <main className="pagina">
      <h1>Talleres del centro cultural</h1>
      <p className="detalle">Inscribite a un taller o creá uno nuevo. Los cupos son limitados.</p>

      <TallerForm onCrear={crear} />

      <section aria-labelledby="titulo-talleres">
        <div className="barra">
          <h2 id="titulo-talleres">Talleres</h2>
          <label className="filtro">
            <input type="checkbox" checked={soloConCupo} onChange={(e) => setSoloConCupo(e.target.checked)} />
            Mostrar solo talleres con cupo disponible
          </label>
        </div>
        <TallerList
          talleres={talleres}
          cargando={cargando}
          error={error}
          soloConCupo={soloConCupo}
          onReintentar={recargar}
          onInscribir={inscribir}
          onDarDeBaja={darDeBaja}
        />
      </section>
    </main>
  );
}
