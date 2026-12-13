import { useEffect, useState, type FormEvent } from 'react';
import { estadosCertificacion, recompensas, seriesIntercambio, type Recompensa } from '../data/recompensas';
import { TarjetaRecompensa } from '../componentes/moleculas/TarjetaRecompensa';
import { AccesoRequerido } from '../componentes/moleculas/AccesoRequerido';
import { guardarSesion, puntosDeSesion, type SesionUsuario } from '../data/sesion';
import {
  acreditarPuntosApi,
  canjearPuntosApi,
  obtenerCuentaPuntosApi,
} from '../services/puntosService';
import {
  obtenerIntercambiosPorPersonaApi,
  registrarIntercambioApi,
} from '../services/formulariosService';

interface EntregaCertificada {
  id: number;
  titulo: string;
  tomo: number;
  estado: string;
  color: string;
  puntos: number;
}

interface PuntosProps {
  sesion: SesionUsuario | null;
  alActualizarSesion: (sesion: SesionUsuario) => void;
}

const obtenerPersonaIdDeSesion = (sesion: SesionUsuario | null): number | null => {
  if (!sesion) return null;
  const datos = sesion as unknown as Record<string, unknown>;
  const candidato = datos.personaId ?? datos.usuarioId ?? datos.id;
  if (typeof candidato === 'number' && Number.isFinite(candidato) && candidato > 0) return candidato;
  if (typeof candidato === 'string' && /^\d+$/.test(candidato.trim())) return Number(candidato.trim());
  return null;
};

const colorPorEstado = (label: string) => {
  const encontrado = estadosCertificacion.find(e => e.label === label);
  return encontrado?.color ?? 'text-success';
};

export const Puntos = ({ sesion, alActualizarSesion }: PuntosProps) => {
  const [puntosUsuario, setPuntosUsuario] = useState(() => puntosDeSesion(sesion));
  const [pestana, setPestana] = useState<'recompensas' | 'intercambio'>('recompensas');
  const [serieId, setSerieId] = useState('');
  const [tomo, setTomo] = useState('');
  const [estadoSeleccionado, setEstadoSeleccionado] = useState('bueno');
  const [historial, setHistorial] = useState<EntregaCertificada[]>([]);
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState<'success' | 'danger'>('success');
  const [procesandoCanje, setProcesandoCanje] = useState(false);
  const [procesandoEntrega, setProcesandoEntrega] = useState(false);

  const usuarioAutenticado = Boolean(sesion && !sesion.isGuest);
  const personaId = obtenerPersonaIdDeSesion(sesion);
  const serieSeleccionada = seriesIntercambio.find(serie => serie.id === serieId);

  useEffect(() => {
    if (!personaId || !sesion || sesion.isGuest) return;
    let cancelado = false;

    obtenerCuentaPuntosApi(personaId)
      .then(cuenta => {
        if (cancelado) return;
        const saldoReal = cuenta?.saldo ?? 0;
        setPuntosUsuario(saldoReal);
        if (saldoReal !== puntosDeSesion(sesion)) {
          const usuarioActualizado: SesionUsuario = {
            ...sesion,
            puntos: saldoReal,
            points: saldoReal,
          };
          guardarSesion(usuarioActualizado);
          alActualizarSesion(usuarioActualizado);
        }
      })
      .catch(err => {
        console.warn('No se pudo sincronizar el saldo con puntos-service:', err);
      });

    obtenerIntercambiosPorPersonaApi(personaId)
      .then(lista => {
        if (cancelado || lista.length === 0) return;
        setHistorial(
          lista.map(item => ({
            id: item.id,
            titulo: item.serieTitulo,
            tomo: item.tomo,
            estado: item.estadoConservacion,
            color: colorPorEstado(item.estadoConservacion),
            puntos: item.puntosAcreditados,
          })),
        );
      })
      .catch(() => {});

    return () => {
      cancelado = true;
    };
  }, [personaId]);

  const guardarPuntos = (nuevosPuntos: number) => {
    if (!sesion || sesion.isGuest) {
      setTipoMensaje('danger');
      setMensaje('Debes iniciar sesión para acumular y canjear puntos.');
      return false;
    }

    const usuarioActualizado: SesionUsuario = {
      ...sesion,
      puntos: nuevosPuntos,
      points: nuevosPuntos,
    };
    guardarSesion(usuarioActualizado);
    alActualizarSesion(usuarioActualizado);
    setPuntosUsuario(nuevosPuntos);
    return true;
  };

  const canjearRecompensa = async (recompensa: Recompensa) => {
    if (!usuarioAutenticado || !sesion) {
      setTipoMensaje('danger');
      setMensaje('Debes iniciar sesión para acumular y canjear puntos.');
      return;
    }

    if (procesandoCanje || puntosUsuario < recompensa.costoPuntos || recompensa.stock <= 0) return;

    if (!personaId) {
      if (guardarPuntos(puntosUsuario - recompensa.costoPuntos)) {
        setTipoMensaje('success');
        setMensaje(`¡Canjeaste: ${recompensa.nombre}! Se agregará a tu cuenta.`);
      }
      return;
    }

    setProcesandoCanje(true);
    try {
      const cuentaActualizada = await canjearPuntosApi(
        personaId,
        recompensa.costoPuntos,
        `Canje de recompensa: ${recompensa.nombre}`,
      );
      guardarPuntos(cuentaActualizada.saldo);
      setTipoMensaje('success');
      setMensaje(`¡Canjeaste: ${recompensa.nombre}! Se agregará a tu cuenta.`);
    } catch (err) {
      setTipoMensaje('danger');
      setMensaje(err instanceof Error ? err.message : 'No se pudo procesar el canje de puntos.');
    } finally {
      setProcesandoCanje(false);
    }
  };

  const procesarCertificacion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (procesandoEntrega) return;

    if (!usuarioAutenticado || !sesion) {
      setTipoMensaje('danger');
      setMensaje('Debes iniciar sesión para entregar mangas y reclamar puntos.');
      return;
    }

    const manga = seriesIntercambio.find(item => item.id === serieId);
    const estado = estadosCertificacion.find(item => item.value === estadoSeleccionado);
    const tomoNumero = Number(tomo);
    if (!manga || !manga.tomos.includes(tomoNumero) || !estado) {
      setTipoMensaje('danger');
      setMensaje('Selecciona una serie, un tomo y un estado de conservación válidos.');
      return;
    }

    const form = event.currentTarget;
    setProcesandoEntrega(true);

    try {
      let nuevoSaldo = puntosUsuario + estado.puntos;
      if (personaId) {
        const cuentaActualizada = await acreditarPuntosApi(
          personaId,
          estado.puntos,
          `Entrega manga usado: ${manga.titulo} Tomo ${tomoNumero} (${estado.label})`,
        );
        nuevoSaldo = cuentaActualizada.saldo;

        await registrarIntercambioApi({
          personaId,
          serieTitulo: manga.titulo,
          tomo: tomoNumero,
          estadoConservacion: estado.label,
          puntosAcreditados: estado.puntos,
        }).catch(() => {});
      }

      if (!guardarPuntos(nuevoSaldo)) return;

      setHistorial(items => [{
        id: Date.now(),
        titulo: manga.titulo,
        tomo: tomoNumero,
        estado: estado.label,
        color: estado.color,
        puntos: estado.puntos,
      }, ...items]);
      setSerieId('');
      setTomo('');
      setEstadoSeleccionado('bueno');
      setTipoMensaje('success');
      setMensaje(`¡Entrega procesada! Se acreditaron ${estado.puntos} puntos.`);
      form.reset();
    } catch (err) {
      setTipoMensaje('danger');
      setMensaje(err instanceof Error ? err.message : 'No se pudieron acreditar los puntos en el servidor.');
    } finally {
      setProcesandoEntrega(false);
    }
  };

  if (!usuarioAutenticado) {
    return (
      <AccesoRequerido
        titulo="Puntos y recompensas"
        descripcion="Inicia sesión para consultar tu saldo, ver recompensas y registrar entregas de mangas."
      />
    );
  }

  return (
    <main className="container points-page py-4 py-lg-5">
      {mensaje && (
        <div className={`alert alert-${tipoMensaje} points-alert`} role="status">
          <i className={`fa-solid ${tipoMensaje === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'} me-2`} aria-hidden="true" />
          {mensaje}
          <button
            className="btn-close btn-close-white"
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => setMensaje('')}
          />
        </div>
      )}

      <section className="points-summary card-panel p-4 p-md-5 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <h1 className="text-white fw-bold fs-2 mb-1">Puntos y Recompensas</h1>
          <p className="text-secondary small mb-0">Acumula puntos y canjéalos por premios exclusivos</p>
        </div>
        <div className="text-md-end">
          <div className="d-flex align-items-center justify-content-md-end gap-2 mb-1">
            <i className="fa-solid fa-star fs-3 reward-points" aria-hidden="true" />
            <span className="text-white fw-bold points-total">{puntosUsuario.toLocaleString('es-CL')}</span>
          </div>
          <p className="text-secondary small mb-0">puntos disponibles</p>
        </div>
      </section>

      {pestana === 'recompensas' && (
        <div className="points-redemption-notice mb-4" role="note">
          <i className="fa-solid fa-store" aria-hidden="true" />
          <span>
            <strong>Retiro presencial:</strong> todas las recompensas canjeadas deben retirarse en persona en la tienda.
          </span>
        </div>
      )}

      <div className="points-tabs d-flex flex-wrap gap-2 p-1 rounded-3 mb-4" role="tablist" aria-label="Secciones de puntos">
        <button
          className={`btn btn-sm px-4 py-2 rounded-2 fw-semibold ${pestana === 'recompensas' ? 'catalog-tab-active' : 'catalog-tab-inactive'}`}
          type="button"
          role="tab"
          aria-selected={pestana === 'recompensas'}
          onClick={() => setPestana('recompensas')}
        >
          Catálogo de recompensas
        </button>
        <button
          className={`btn btn-sm px-4 py-2 rounded-2 fw-semibold ${pestana === 'intercambio' ? 'catalog-tab-active' : 'catalog-tab-inactive'}`}
          type="button"
          role="tab"
          aria-selected={pestana === 'intercambio'}
          onClick={() => setPestana('intercambio')}
        >
          Entregar manga usado
        </button>
      </div>

      {pestana === 'recompensas' ? (
        <section className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4" aria-label="Catálogo de recompensas">
          {recompensas.map(recompensa => (
            <div className="col" key={recompensa.id}>
              <TarjetaRecompensa
                recompensa={recompensa}
                puntosUsuario={puntosUsuario}
                usuarioAutenticado={usuarioAutenticado}
                alCanjear={canjearRecompensa}
              />
            </div>
          ))}
        </section>
      ) : (
        <section className="row g-4" aria-label="Entregar manga usado">
          <div className="col-lg-5">
            <div className="card-panel p-4 h-100">
              <h2 className="text-white fw-bold mb-3 fs-5">Certificar Manga Usado</h2>
              <form onSubmit={procesarCertificacion}>
                <div className="mb-3">
                  <label className="form-label text-secondary small" htmlFor="select-manga">Selecciona el manga</label>
                  <select
                    id="select-manga"
                    className="form-select points-select"
                    value={serieId}
                    onChange={event => {
                      setSerieId(event.target.value);
                      setTomo('');
                    }}
                    required
                  >
                    <option value="">Selecciona una serie</option>
                    {seriesIntercambio.map(serie => (
                      <option key={serie.id} value={serie.id}>{serie.titulo}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label text-secondary small" htmlFor="select-tomo">Selecciona el tomo</label>
                  <select
                    id="select-tomo"
                    className="form-select points-select"
                    value={tomo}
                    onChange={event => setTomo(event.target.value)}
                    disabled={!serieSeleccionada}
                    required
                  >
                    <option value="">{serieSeleccionada ? 'Selecciona el tomo' : 'Selecciona primero una serie'}</option>
                    {serieSeleccionada?.tomos.map(numero => (
                      <option key={numero} value={numero}>Tomo {numero}</option>
                    ))}
                  </select>
                </div>

                <fieldset className="mb-3">
                  <legend className="form-label text-secondary small mb-2">Estado de conservación</legend>
                  <div className="d-flex flex-column gap-2">
                    {estadosCertificacion.map(estado => (
                      <label className="points-condition-option d-flex align-items-center justify-content-between p-2 rounded-3" key={estado.value}>
                        <span className="d-flex align-items-center gap-2">
                          <input
                            className="form-check-input m-0"
                            type="radio"
                            name="estado"
                            value={estado.value}
                            checked={estadoSeleccionado === estado.value}
                            onChange={() => setEstadoSeleccionado(estado.value)}
                          />
                          <span className="text-white small">{estado.label}</span>
                        </span>
                        <span className={`small fw-bold ${estado.color}`}>
                          {estado.puntos > 0
                            ? `+${estado.puntos} pts`
                            : <i className="fa-solid fa-circle-xmark" aria-label="Sin puntos" />}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <button className="btn-magenta w-100 mt-2" type="submit" disabled={procesandoEntrega}>
                  {procesandoEntrega ? 'Acreditando puntos...' : 'Entregar y reclamar puntos'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card-panel p-4 h-100">
              <h2 className="text-white fw-bold mb-3 fs-5">Historial de Entregas</h2>
              {historial.length === 0 ? (
                <div className="points-empty-history text-center p-5">
                  <i className="fa-solid fa-box-open text-secondary fs-1 mb-2" aria-hidden="true" />
                  <p className="text-secondary small m-0">Aún no has entregado mangas usados</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {historial.map(entrega => (
                    <article className="card-panel p-3 d-flex align-items-center justify-content-between gap-3" key={entrega.id}>
                      <div className="d-flex align-items-center gap-3">
                        <i className={`fa-solid fa-circle-check ${entrega.color} fs-5`} aria-hidden="true" />
                        <div>
                          <h3 className="text-white fw-bold mb-0 fs-6">{entrega.titulo} — Tomo {entrega.tomo}</h3>
                          <span className="text-secondary points-history-detail">{entrega.estado} · Registrado</span>
                        </div>
                      </div>
                      <span className={`fw-bold ${entrega.color}`}>
                        {entrega.puntos > 0 ? `+${entrega.puntos}` : '—'}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
};