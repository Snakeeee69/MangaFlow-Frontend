import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AccesoRequerido } from '../componentes/moleculas/AccesoRequerido';
import { formatearCLP } from '../data/carrito';
import { slugManga, type MangaCatalogo } from '../data/catalogo';
import { puntosDeSesion, type SesionUsuario } from '../data/sesion';
import {
  obtenerMisFormulariosApi,
  type EstadoFormulario,
  type FormularioContactoResponse,
} from '../services/formulariosService';
import {
  obtenerPedidosPorPersonaApi,
  type PedidoBackendResponse,
} from '../services/pedidosService';
import { obtenerCuentaPuntosApi } from '../services/puntosService';
import {
  actualizarPerfilPersonaApi,
  subirFotoPerfilApi,
} from '../services/personasService';

interface CuentaProps {
  sesion: SesionUsuario | null;
  mangas: MangaCatalogo[];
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

const badgeEstadoPedido = (estado: PedidoBackendResponse['estado']) => {
  if (estado === 'CONFIRMADO') return 'bg-success';
  if (estado === 'CANCELADO') return 'bg-danger';
  return 'bg-warning text-dark';
};

const badgeEstadoMensaje = (estado: EstadoFormulario) => {
  if (estado === 'RESPONDIDO') return 'bg-success';
  if (estado === 'LEIDO') return 'bg-info text-dark';
  return 'bg-warning text-dark';
};

export const Cuenta = ({ sesion, mangas, alActualizarSesion }: CuentaProps) => {
  const [pedidosBackend, setPedidosBackend] = useState<PedidoBackendResponse[]>([]);
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [mensajesBuzon, setMensajesBuzon] = useState<FormularioContactoResponse[]>([]);
  const [cargandoMensajes, setCargandoMensajes] = useState(false);

  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [nombreForm, setNombreForm] = useState(sesion?.nombre ?? '');
  const [telefonoForm, setTelefonoForm] = useState(sesion?.telefono ?? '');
  const [direccionForm, setDireccionForm] = useState(sesion?.direccion ?? '');
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [mensajePerfil, setMensajePerfil] = useState('');
  const [errorPerfil, setErrorPerfil] = useState('');

  const personaId = obtenerPersonaIdDeSesion(sesion);

  useEffect(() => {
    setNombreForm(sesion?.nombre ?? '');
    setTelefonoForm(sesion?.telefono ?? '');
    setDireccionForm(sesion?.direccion ?? '');
  }, [sesion?.nombre, sesion?.telefono, sesion?.direccion]);

  useEffect(() => {
    if (!personaId || !sesion || sesion.isGuest) return;
    let cancelado = false;
    setCargandoPedidos(true);

    obtenerPedidosPorPersonaApi(personaId)
      .then(lista => {
        if (!cancelado) {
          const ordenados = [...lista].sort(
            (a, b) => Date.parse(b.fechaCreacion) - Date.parse(a.fechaCreacion),
          );
          setPedidosBackend(ordenados);
        }
      })
      .catch(err => {
        console.warn('No se pudieron cargar los pedidos desde pedidos-service:', err);
      })
      .finally(() => {
        if (!cancelado) setCargandoPedidos(false);
      });

    obtenerCuentaPuntosApi(personaId)
      .then(cuenta => {
        if (cancelado) return;
        const saldoReal = cuenta?.saldo ?? 0;
        if (saldoReal !== puntosDeSesion(sesion)) {
          alActualizarSesion({
            ...sesion,
            puntos: saldoReal,
            points: saldoReal,
          });
        }
      })
      .catch(err => {
        console.warn('No se pudo sincronizar el saldo con puntos-service:', err);
      });

    return () => {
      cancelado = true;
    };
  }, [personaId]);

  useEffect(() => {
    const correoUsuario = sesion?.email?.trim();
    if (!correoUsuario || !sesion || sesion.isGuest) return;
    let cancelado = false;
    setCargandoMensajes(true);

    obtenerMisFormulariosApi(correoUsuario)
      .then(lista => {
        if (!cancelado) {
          setMensajesBuzon(lista);
        }
      })
      .catch(err => {
        console.warn('No se pudieron cargar los mensajes del buzón:', err);
      })
      .finally(() => {
        if (!cancelado) setCargandoMensajes(false);
      });

    return () => {
      cancelado = true;
    };
  }, [sesion?.email, sesion?.isGuest]);

  if (!sesion || sesion.isGuest) {
    return (
      <AccesoRequerido
        titulo="Tu cuenta MangaFlow"
        descripcion="Inicia sesión para ver tus puntos, lista de deseos y compras."
      />
    );
  }

  const comprasLocales = sesion.compras ?? [];
  const mangasDeseados = (sesion.wishlist ?? [])
    .map(id => mangas.find(manga => manga.id === id))
    .filter((manga): manga is MangaCatalogo => Boolean(manga));

  const quitarDeDeseos = (id: number) => {
    alActualizarSesion({
      ...sesion,
      wishlist: (sesion.wishlist ?? []).filter(mangaId => mangaId !== id),
    });
  };

  const manejarSubidaFoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setErrorPerfil('');
    setMensajePerfil('');
    setSubiendoFoto(true);

    try {
      if (personaId) {
        const personaActualizada = await subirFotoPerfilApi(personaId, archivo);
        alActualizarSesion({
          ...sesion,
          fotoPerfil: personaActualizada.fotoPerfil,
        });
        setMensajePerfil('Foto de perfil actualizada en el servidor.');
      } else {
        const urlLocal = URL.createObjectURL(archivo);
        alActualizarSesion({
          ...sesion,
          fotoPerfil: urlLocal,
        });
        setMensajePerfil('Foto de perfil actualizada.');
      }
    } catch (err) {
      const urlLocal = URL.createObjectURL(archivo);
      alActualizarSesion({
        ...sesion,
        fotoPerfil: urlLocal,
      });
      setMensajePerfil(
        err instanceof Error
          ? 'Vista previa actualizada localmente (sin conexión al servidor de personas).'
          : 'Foto de perfil actualizada.',
      );
    } finally {
      setSubiendoFoto(false);
    }
  };

  const guardarDatosPerfil = async (e: FormEvent) => {
    e.preventDefault();
    setErrorPerfil('');
    setMensajePerfil('');

    const nombreLimpio = nombreForm.trim();
    if (!nombreLimpio) {
      setErrorPerfil('El nombre no puede estar vacío.');
      return;
    }

    setGuardandoPerfil(true);
    try {
      if (personaId) {
        const actualizada = await actualizarPerfilPersonaApi(personaId, {
          nombre: nombreLimpio,
          telefono: telefonoForm.trim(),
          direccion: direccionForm.trim(),
        });
        alActualizarSesion({
          ...sesion,
          nombre: actualizada.nombre || nombreLimpio,
          telefono: actualizada.telefono ?? telefonoForm.trim(),
          direccion: actualizada.direccion ?? direccionForm.trim(),
        });
      } else {
        alActualizarSesion({
          ...sesion,
          nombre: nombreLimpio,
          telefono: telefonoForm.trim(),
          direccion: direccionForm.trim(),
        });
      }
      setEditandoPerfil(false);
      setMensajePerfil('Datos de perfil guardados correctamente.');
    } catch {
      alActualizarSesion({
        ...sesion,
        nombre: nombreLimpio,
        telefono: telefonoForm.trim(),
        direccion: direccionForm.trim(),
      });
      setEditandoPerfil(false);
      setMensajePerfil('Datos de perfil guardados.');
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const totalHistorial = pedidosBackend.length > 0 ? pedidosBackend.length : comprasLocales.length;

  return (
    <main className="container account-page py-4 py-lg-5">
      {mensajePerfil && (
        <div className="alert alert-success d-flex justify-content-between align-items-center mb-4" role="status">
          <span>{mensajePerfil}</span>
          <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => setMensajePerfil('')} />
        </div>
      )}

      {errorPerfil && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center mb-4" role="alert">
          <span>{errorPerfil}</span>
          <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => setErrorPerfil('')} />
        </div>
      )}

      <section className="account-profile p-4 p-md-5 rounded-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
          <div className="d-flex align-items-center gap-3">
            <div className="position-relative flex-shrink-0">
              {sesion.fotoPerfil ? (
                <img
                  src={sesion.fotoPerfil}
                  alt={sesion.nombre || 'Avatar'}
                  className="rounded-circle"
                  style={{ width: '76px', height: '76px', objectFit: 'cover', border: '2px solid var(--accent)' }}
                  onError={ev => {
                    ev.currentTarget.onerror = null;
                    ev.currentTarget.src = '/images/logo/logoMangaFlow.png';
                  }}
                />
              ) : (
                <span className="account-avatar" aria-hidden="true">
                  {(sesion.nombre || sesion.email || 'U').charAt(0).toLocaleUpperCase('es')}
                </span>
              )}

              <label
                htmlFor="input-foto-perfil"
                className="btn btn-sm btn-dark rounded-circle position-absolute bottom-0 end-0 border border-secondary"
                style={{ width: '28px', height: '28px', padding: 0, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                title="Cambiar foto de perfil"
              >
                <i className={`fa-solid ${subiendoFoto ? 'fa-spinner fa-spin' : 'fa-camera'} extra-small text-white`} aria-hidden="true" />
              </label>
              <input
                id="input-foto-perfil"
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={e => void manejarSubidaFoto(e)}
                disabled={subiendoFoto}
              />
            </div>

            <div>
              <p className="text-accent small fw-bold text-uppercase mb-1">Mi cuenta</p>
              <h1 className="text-white fw-bold fs-3 mb-1">{sesion.nombre || 'Lector MangaFlow'}</h1>
              <p className="text-secondary small mb-1">{sesion.email}</p>
              {(sesion.telefono || sesion.direccion) && (
                <p className="text-secondary extra-small mb-2">
                  {sesion.telefono && <span className="me-3"><i className="fa-solid fa-phone me-1" />{sesion.telefono}</span>}
                  {sesion.direccion && <span><i className="fa-solid fa-location-dot me-1" />{sesion.direccion}</span>}
                </p>
              )}
              <button
                type="button"
                className="btn btn-sm btn-outline-light mt-1"
                onClick={() => setEditandoPerfil(v => !v)}
              >
                <i className={`fa-solid ${editandoPerfil ? 'fa-xmark' : 'fa-pen'} me-1`} aria-hidden="true" />
                {editandoPerfil ? 'Cancelar edición' : 'Editar perfil'}
              </button>
            </div>
          </div>

          <div className="account-points-box text-md-end">
            <span className="text-secondary small d-block">Saldo de puntos</span>
            <span className="account-points fw-bold fs-2">
              <i className="fa-solid fa-star me-2" aria-hidden="true" />
              {puntosDeSesion(sesion).toLocaleString('es-CL')}
            </span>
          </div>
        </div>

        {editandoPerfil && (
          <form onSubmit={e => void guardarDatosPerfil(e)} className="mt-4 pt-4 border-top border-secondary border-opacity-25">
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label text-secondary small" htmlFor="perfil-nombre">Nombre completo *</label>
                <input
                  id="perfil-nombre"
                  type="text"
                  className="form-control bg-dark text-white border-secondary"
                  value={nombreForm}
                  onChange={e => setNombreForm(e.target.value)}
                  required
                  maxLength={100}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label text-secondary small" htmlFor="perfil-telefono">Teléfono</label>
                <input
                  id="perfil-telefono"
                  type="tel"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="+56 9 1234 5678"
                  value={telefonoForm}
                  onChange={e => setTelefonoForm(e.target.value)}
                  maxLength={25}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label text-secondary small" htmlFor="perfil-direccion">Dirección de despacho</label>
                <input
                  id="perfil-direccion"
                  type="text"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="Calle, número y comuna"
                  value={direccionForm}
                  onChange={e => setDireccionForm(e.target.value)}
                  maxLength={160}
                />
              </div>
              <div className="col-12 text-end">
                <button type="submit" className="btn-magenta btn-sm px-4" disabled={guardandoPerfil}>
                  {guardandoPerfil ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      <section className="account-empty p-4 rounded-3 mb-4" aria-labelledby="account-coupons-title">
        <div className="d-flex justify-content-between align-items-center gap-3 mb-2">
          <div>
            <h2 id="account-coupons-title" className="text-white fw-bold fs-5 mb-1">Cupones para mangas físicos</h2>
            <p className="text-secondary small mb-0">Cada tomo digital comprado agrega un cupón de $2.300.</p>
          </div>
          <span className="account-count">{sesion.cuponesFisicos?.length ?? 0}</span>
        </div>
        {sesion.cuponesFisicos?.length ? (
          <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
            {sesion.cuponesFisicos.map(codigo => (
              <li className="text-white small" key={codigo}>
                <i className="fa-solid fa-ticket text-accent me-2" aria-hidden="true" />
                {codigo} · Descuento de $2.300
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-secondary small mb-0">Todavía no tienes cupones disponibles.</p>
        )}
      </section>

      <section className="mb-5" aria-labelledby="account-mailbox-title">
        <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
          <div>
            <h2 id="account-mailbox-title" className="text-white fw-bold fs-4 mb-1">Buzón de consultas</h2>
            <p className="text-secondary small mb-0">Mensajes enviados al equipo de MangaFlow y sus respuestas.</p>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Link to="/contacto" className="btn btn-sm btn-outline-light">
              <i className="fa-solid fa-plus me-1" aria-hidden="true" />
              Nueva consulta
            </Link>
            <span className="account-count">{mensajesBuzon.length}</span>
          </div>
        </div>

        {cargandoMensajes ? (
          <div className="account-empty p-4 rounded-3 text-center">
            <p className="text-secondary small mb-0">Cargando tu buzón de mensajes...</p>
          </div>
        ) : mensajesBuzon.length === 0 ? (
          <div className="account-empty p-4 rounded-3 text-center">
            <i className="fa-regular fa-envelope text-accent fs-3 mb-2" aria-hidden="true" />
            <p className="text-secondary small mb-2">Todavía no has enviado consultas desde tu correo.</p>
            <Link to="/contacto" className="text-accent small fw-semibold">Escribir al equipo de atención</Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {mensajesBuzon.map(item => (
              <details className="account-order-card p-3 p-md-4 rounded-3" key={item.id} open={Boolean(item.respuestaAdmin)}>
                <summary className="d-flex flex-wrap justify-content-between align-items-center gap-2" style={{ cursor: 'pointer' }}>
                  <div className="min-w-0">
                    <strong className="text-white d-inline-block me-2">#{item.id} · {item.asunto}</strong>
                    <span className={`badge ${badgeEstadoMensaje(item.estado)}`}>{item.estado}</span>
                  </div>
                  <span className="text-secondary small text-nowrap">
                    {new Date(item.fechaCreacion).toLocaleDateString('es-CL')}
                  </span>
                </summary>
                <div className="mt-3 pt-3 border-top border-secondary border-opacity-25">
                  <p className="text-secondary small mb-1">Tu mensaje:</p>
                  <p className="text-white small mb-3" style={{ whiteSpace: 'pre-wrap' }}>{item.mensaje}</p>
                  {item.respuestaAdmin ? (
                    <div className="p-3 rounded-3 bg-dark border border-success border-opacity-50">
                      <p className="text-success small fw-semibold mb-1">
                        <i className="fa-solid fa-reply me-2" aria-hidden="true" />
                        Respuesta del equipo MangaFlow
                      </p>
                      <p className="text-white small mb-0" style={{ whiteSpace: 'pre-wrap' }}>{item.respuestaAdmin}</p>
                    </div>
                  ) : (
                    <p className="text-secondary extra-small mb-0">
                      <i className="fa-regular fa-clock me-1" aria-hidden="true" />
                      Aún sin respuesta del administrador.
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      <section className="mb-5">
        <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
          <div>
            <h2 className="text-white fw-bold fs-4 mb-1">Mi lista de deseos</h2>
            <p className="text-secondary small mb-0">Mangas que guardaste para revisar después.</p>
          </div>
          <span className="account-count">{mangasDeseados.length}</span>
        </div>
        {mangasDeseados.length === 0 ? (
          <div className="account-empty p-4 rounded-3 text-center">
            <i className="fa-regular fa-heart text-accent fs-3 mb-2" aria-hidden="true" />
            <p className="text-secondary small mb-2">Todavía no agregaste mangas a tu lista.</p>
            <Link to="/catalogo" className="text-accent small fw-semibold">Explorar catálogo</Link>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
            {mangasDeseados.map(manga => (
              <div className="col" key={manga.id}>
                <article className="account-wishlist-card p-3 rounded-3 d-flex gap-3 h-100">
                  <img className="account-wishlist-cover rounded-2" src={manga.imagen} alt={manga.titulo} />
                  <div className="flex-grow-1 min-w-0">
                    <h3 className="text-white fw-semibold fs-6 text-truncate mb-1">{manga.titulo}</h3>
                    <p className="text-secondary small mb-2">{formatearCLP(manga.precio)}</p>
                    <div className="d-flex flex-wrap gap-2">
                      <Link className="text-accent small text-decoration-none" to={`/detalle-manga/${slugManga(manga.titulo)}`}>Ver manga</Link>
                      <button className="account-remove-link" type="button" onClick={() => quitarDeDeseos(manga.id)}>Quitar</button>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
          <div>
            <h2 className="text-white fw-bold fs-4 mb-1">Historial de compras</h2>
            <p className="text-secondary small mb-0">Pedidos registrados en tu cuenta MangaFlow.</p>
          </div>
          <span className="account-count">{totalHistorial}</span>
        </div>

        {cargandoPedidos ? (
          <div className="account-empty p-4 rounded-3 text-center">
            <p className="text-secondary small mb-0">Cargando tus pedidos...</p>
          </div>
        ) : pedidosBackend.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {pedidosBackend.map(pedido => {
              const folio = `MF-${String(pedido.id).padStart(5, '0')}`;
              const manga = mangas.find(m => m.id === pedido.mangaId);
              const boletaLocal = comprasLocales.find(c => c.folio === folio);

              return (
                <article className="account-order-card p-3 p-md-4 rounded-3" key={pedido.id}>
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <h3 className="text-white fw-semibold fs-6 mb-0">Pedido {folio}</h3>
                        <span className={`badge ${badgeEstadoPedido(pedido.estado)}`}>
                          {pedido.estado}
                        </span>
                      </div>
                      <span className="text-secondary small">
                        {new Date(pedido.fechaCreacion).toLocaleDateString('es-CL')}
                      </span>
                    </div>
                    <span className="account-order-total fw-bold">{formatearCLP(pedido.total)}</span>
                  </div>

                  <div className="d-flex flex-column gap-2">
                    <div className="d-flex justify-content-between gap-3 text-secondary small">
                      <span>
                        {manga?.titulo ?? `Manga #${pedido.mangaId}`} × {pedido.cantidad}
                      </span>
                      <span className="text-white flex-shrink-0">
                        {formatearCLP(pedido.precioUnitario * pedido.cantidad)}
                      </span>
                    </div>
                  </div>

                  {boletaLocal && (
                    <details className="account-receipt-details mt-3">
                      <summary>Ver boleta electrónica</summary>
                      <div className="account-receipt-content mt-3 p-3 rounded-3">
                        <div className="d-flex justify-content-between gap-3 mb-3">
                          <strong className="text-white">MangaFlow SpA</strong>
                          <span className="text-secondary small">{boletaLocal.folio}</span>
                        </div>
                        <div className="d-flex flex-column gap-2 small">
                          {boletaLocal.subtotalNeto !== undefined && (
                            <div className="d-flex justify-content-between text-secondary">
                              <span>Subtotal neto</span><span className="text-white">{formatearCLP(boletaLocal.subtotalNeto)}</span>
                            </div>
                          )}
                          {boletaLocal.iva !== undefined && (
                            <div className="d-flex justify-content-between text-secondary">
                              <span>IVA (19%)</span><span className="text-white">{formatearCLP(boletaLocal.iva)}</span>
                            </div>
                          )}
                          {(boletaLocal.descuentoPuntos ?? 0) > 0 && (
                            <div className="d-flex justify-content-between text-secondary">
                              <span>Descuento por puntos</span><span className="text-success">−{formatearCLP(boletaLocal.descuentoPuntos ?? 0)}</span>
                            </div>
                          )}
                          {(boletaLocal.descuentoCupon ?? 0) > 0 && (
                            <div className="d-flex justify-content-between text-secondary">
                              <span>Cupón físico {boletaLocal.cuponAplicado ? `(${boletaLocal.cuponAplicado})` : ''}</span>
                              <span className="text-success">−{formatearCLP(boletaLocal.descuentoCupon ?? 0)}</span>
                            </div>
                          )}
                          <div className="d-flex justify-content-between fw-bold border-top border-secondary border-opacity-25 pt-2">
                            <span className="text-white">Total pagado</span><span className="account-order-total">{formatearCLP(boletaLocal.total)}</span>
                          </div>
                          <div className="d-flex justify-content-between text-secondary">
                            <span>Medio de pago</span><span className="text-white">{boletaLocal.medioPago ?? 'No registrado'}</span>
                          </div>
                          {boletaLocal.direccionEntrega && (
                            <div className="d-flex justify-content-between gap-3 text-secondary">
                              <span>Entrega</span><span className="text-white text-end">{boletaLocal.direccionEntrega}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </details>
                  )}
                </article>
              );
            })}
          </div>
        ) : comprasLocales.length === 0 ? (
          <div className="account-empty p-4 rounded-3 text-center">
            <i className="fa-solid fa-receipt text-accent fs-3 mb-2" aria-hidden="true" />
            <p className="text-secondary small mb-2">Aún no tienes compras registradas.</p>
            <Link to="/catalogo" className="text-accent small fw-semibold">Ir al catálogo</Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {comprasLocales.map(compra => (
              <article className="account-order-card p-3 p-md-4 rounded-3" key={compra.id}>
                <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                  <div>
                    <h3 className="text-white fw-semibold fs-6 mb-1">Compra {compra.folio}</h3>
                    <span className="text-secondary small">
                      {new Date(compra.fecha).toLocaleDateString('es-CL')}
                    </span>
                  </div>
                  <span className="account-order-total fw-bold">{formatearCLP(compra.total)}</span>
                </div>
                <div className="d-flex flex-column gap-2">
                  {compra.items.map(item => (
                    <div className="d-flex justify-content-between gap-3 text-secondary small" key={`${compra.id}-${item.id}`}>
                      <span>{item.titulo} · {item.formato} × {item.quantity}</span>
                      <span className="text-white flex-shrink-0">{formatearCLP(item.precio * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};