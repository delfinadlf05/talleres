import { useCallback, useEffect, useState } from 'react';
import * as api from '../services/api.js';

// Estado de los talleres: lista, carga, error, filtro "con cupo" y acciones.
// Las acciones (crear, inscribir, dar de baja) lanzan el error de la API para que
// el formulario o la tarjeta que las llamó lo muestre junto a donde el usuario actuó.
export default function useTalleres() {
  const [talleres, setTalleres] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [soloConCupo, setSoloConCupo] = useState(false);

  const obtener = useCallback(
    () => (soloConCupo ? api.listarDisponibles() : api.listarTalleres()),
    [soloConCupo],
  );

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setTalleres(await obtener());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [obtener]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Refresca la lista sin mostrar el indicador de carga (para no desmontar formularios).
  const refrescar = useCallback(async () => {
    try {
      setTalleres(await obtener());
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }, [obtener]);

  const crear = async (datos) => {
    await api.crearTaller(datos);
    await refrescar();
  };

  const inscribir = async (tallerId, datos) => {
    await api.inscribirPersona(tallerId, datos);
    await refrescar();
  };

  const darDeBaja = async (tallerId, email) => {
    await api.darDeBajaPersona(tallerId, email);
    await refrescar();
  };

  return { talleres, cargando, error, soloConCupo, setSoloConCupo, recargar: cargar, crear, inscribir, darDeBaja };
}
