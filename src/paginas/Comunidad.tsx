import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { SesionUsuario } from '../data/sesion';
import {
  comentarPeticionApi,
  crearPeticionApi,
  obtenerPeticionesApi,
  votarPeticionApi,
  type PeticionComunidad,
} from '../services/catalogoService';

interface ComunidadProps {
  sesion: SesionUsuario | null;
}

const peticionesSemilla: PeticionComunidad[] = [
  {
    id: 1,
    titulo: 'Chainsaw Man',
    descripcion: 'El manga de Tatsuki Fujimoto sobre Denji y sus aventuras como cazador de demonios. Sería increíble tenerlo en físico en la tienda.',
    autor: 'Carlos M.',
    imagen: '/images/peticiones/chainsaw_man.webp',
    votosSi: 47,
    votosNo: 3,
    miVoto: null,
    fecha: '2026-05-10',
    comentarios: [
      {
        id: 101,
        autor: 'Valentina R.',
        contenido: '¡Totalmente de acuerdo! La edición de Ivrea quedaría genial en el catálogo físico.',
        fecha: '2026-05-11',
      },
      {
        id: 102,
        autor: 'Tomás G.',
        contenido: 'Yo compraría los primeros 5 tomos apenas lleguen a Eurocentro.',
        fecha: '2026-05-12',
      },
    ],
  },
  {
    id: 2,
    titulo: 'Blue Lock',
    descripcion: 'Manga de fútbol con una premisa única: 300 delanteros encerrados compitiendo por un cupo en la selección japonesa.',
    autor: 'Valentina R.',
    imagen: '/images/peticiones/blue_lock.webp',
    votosSi: 34,
    votosNo: 6,
    miVoto: null,
    fecha: '2026-05-18',
    comentarios: [
      {
        id: 103,
        autor: 'Diego P.',
        contenido: 'El arte de los partidos es brutal, voto que sí.',
        fecha: '2026-05-19',
      },
    ],
  },
  {
    id: 3,
    titulo: 'Dungeon Meshi (Tragones y Mazmorras)',
    descripcion: 'El manga de cocina y fantasía de Ryoko Kui. Los tomos físicos son una joya para coleccionar.',
    autor: 'Tomás G.',
    imagen: '/images/peticiones/dungeon_meshi.jpg',
    votosSi: 29,
    votosNo: 2,
    miVoto: null,
    fecha: '2026-06-01',
    comentarios: [
      {
        id: 104,
        autor: 'Camila S.',
        contenido: 'Ojalá traigan la edición completa, es de mis favoritos.',
        fecha: '2026-06-02',
      },
    ],
  },
];

const fechaHoy = () => {
  const f = new Date();
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
};

export const Comunidad = ({ sesion }: ComunidadProps) => {
  const [peticiones, setPeticiones] = useState<PeticionComunidad[]>(peticionesSemilla);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [previewImagen, setPreviewImagen] = useState<string>('');
  const [nuevoComentario, setNuevoComentario] = useState<Record<number, string>>({});
  const [abiertosComentarios, setAbiertosComentarios] = useState<Record<number, boolean>>({ 1: true });
  const [errorForm, setErrorForm] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  const usuarioAutenticado = Boolean(sesion && !sesion.isGuest);
  const personaId = typeof sesion?.personaId === 'number' ? sesion.personaId : undefined;
  const nombreUsuario = sesion?.nombre || sesion?.email?.split('@')[0] || 'Lector';

  useEffect(() => {
    let cancelado = false;
    obtenerPeticionesApi(personaId)
      .then(lista => {
        if (!cancelado && lista.length > 0) setPeticiones(lista);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [personaId]);

  useEffect(() => {
    if (!mensajeExito) return;
    const t = window.setTimeout(() => setMensajeExito(''), 3500);
    return () => window.clearTimeout(t);
  }, [mensajeExito]);

  const manejarSeleccionImagen = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setArchivoImagen(file);
    if (file) {
      setPreviewImagen(URL.createObjectURL(file));
    } else {
      setPreviewImagen('');
    }
  };

  const manejarVoto = async (peticion: PeticionComunidad, tipo: 'SI' | 'NO') => {
    if (!usuarioAutenticado || !personaId) {
      setErrorForm('Inicia sesión para votar las peticiones de la comunidad.');
      return;
    }

    setPeticiones(actuales => actuales.map(item => {
      if (item.id !== peticion.id) return item;
      let votosSi = item.votosSi;
      let votosNo = item.votosNo;
      let miVoto: 'SI' | 'NO' | null = item.miVoto ?? null;

      if (miVoto === tipo) {
        if (tipo === 'SI') votosSi = Math.max(0, votosSi - 1);
        else votosNo = Math.max(0, votosNo - 1);
        miVoto = null;
      } else {
        if (miVoto === 'SI') votosSi = Math.max(0, votosSi - 1);
        if (miVoto === 'NO') votosNo = Math.max(0, votosNo - 1);
        if (tipo === 'SI') votosSi += 1;
        else votosNo += 1;
        miVoto = tipo;
      }
      return { ...item, votosSi, votosNo, miVoto };
    }));

    try {
      const actualizada = await votarPeticionApi(peticion.id, personaId, tipo);
      setPeticiones(actuales => actuales.map(p => (p.id === actualizada.id ? actualizada : p)));
    } catch {}
  };

  const manejarCrearPeticion = async (e: FormEvent) => {
    e.preventDefault();
    setErrorForm('');

    if (!usuarioAutenticado) {
      setErrorForm('Debes iniciar sesión para publicar una petición de manga.');
      return;
    }
    const tituloLimpio = titulo.trim();
    if (!tituloLimpio) {
      setErrorForm('El nombre del manga es obligatorio.');
      return;
    }

    setEnviando(true);
    try {
      const formData = new FormData();
      formData.append('titulo', tituloLimpio);
      formData.append('descripcion', descripcion.trim());
      formData.append('autor', nombreUsuario);
      if (personaId) formData.append('personaId', String(personaId));
      if (archivoImagen) formData.append('archivo', archivoImagen);

      const creada = await crearPeticionApi(formData);
      setPeticiones(prev => [creada, ...prev]);
    } catch {
      const nuevaLocal: PeticionComunidad = {
        id: Date.now(),
        titulo: tituloLimpio,
        descripcion: descripcion.trim(),
        autor: nombreUsuario,
        imagen: previewImagen || '/images/logo/logoMangaFlow.png',
        votosSi: 1,
        votosNo: 0,
        miVoto: 'SI',
        fecha: fechaHoy(),
        comentarios: [],
      };
      setPeticiones(prev => [nuevaLocal, ...prev]);
    } finally {
      setEnviando(false);
      setTitulo('');
      setDescripcion('');
      setArchivoImagen(null);
      setPreviewImagen('');
      setMensajeExito('¡Petición publicada en la comunidad!');
    }
  };

  const manejarEnviarComentario = async (e: FormEvent, peticionId: number) => {
    e.preventDefault();
    if (!usuarioAutenticado) {
      setErrorForm('Inicia sesión para comentar en las publicaciones.');
      return;
    }
    const texto = (nuevoComentario[peticionId] ?? '').trim();
    if (!texto) return;

    setNuevoComentario(prev => ({ ...prev, [peticionId]: '' }));
    setAbiertosComentarios(prev => ({ ...prev, [peticionId]: true }));

    try {
      const actualizada = await comentarPeticionApi(peticionId, nombreUsuario, texto);
      setPeticiones(prev => prev.map(p => (p.id === actualizada.id ? actualizada : p)));
    } catch {
      setPeticiones(prev => prev.map(p => {
        if (p.id !== peticionId) return p;
        return {
          ...p,
          comentarios: [
            ...p.comentarios,
            { id: Date.now(), autor: nombreUsuario, contenido: texto, fecha: fechaHoy() },
          ],
        };
      }));
    }
  };

  const peticionesOrdenadas = [...peticiones].sort(
    (a, b) => (b.votosSi - b.votosNo) - (a.votosSi - a.votosNo),
  );

  return (
    <main className="container roadmap-page py-4 py-lg-5">
      <header className="text-center mb-5">
        <span className="roadmap-eyebrow badge px-3 py-2 rounded-pill fw-bold text-uppercase mb-3">
          Comunidad MangaFlow
        </span>
        <h1 className="text-white fw-bold fs-2 mb-2">Peticiones y Debates de Lectores</h1>
        <p className="roadmap-intro text-secondary mx-auto mb-0">
          Propón nuevos mangas para el catálogo, vota Sí o No por tus favoritos y debate con otros coleccionistas.
        </p>
      </header>

      {errorForm && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center mb-4" role="alert">
          <span>{errorForm}</span>
          <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => setErrorForm('')} />
        </div>
      )}

      {mensajeExito && (
        <div className="request-success d-flex align-items-center gap-2 px-3 py-3 rounded-3 mb-4" role="status">
          <i className="fa-solid fa-circle-check fs-5" aria-hidden="true" />
          {mensajeExito}
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="text-white fw-bold fs-4 m-0">Publicaciones activas</h2>
            <span className="text-secondary small fw-semibold">
              {peticiones.length} {peticiones.length === 1 ? 'petición' : 'peticiones'}
            </span>
          </div>

          <div className="d-flex flex-column gap-4">
            {peticionesOrdenadas.map((peticion, indice) => {
              const comentariosVisibles = Boolean(abiertosComentarios[peticion.id]);
              return (
                <article className="card-panel p-3 p-md-4 rounded-4" key={peticion.id}>
                  <div className="d-flex flex-column flex-sm-row gap-3">
                    {peticion.imagen && (
                      <img
                        src={peticion.imagen}
                        alt={peticion.titulo}
                        className="rounded-3 flex-shrink-0"
                        style={{ width: '96px', height: '132px', objectFit: 'cover', background: '#231238' }}
                        onError={ev => {
                          ev.currentTarget.onerror = null;
                          ev.currentTarget.src = '/images/logo/logoMangaFlow.png';
                        }}
                      />
                    )}

                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                        <span className="badge bg-purple">#{indice + 1} en ranking</span>
                        <span className="request-meta">
                          Publicado por <strong className="text-light">{peticion.autor}</strong> · {peticion.fecha}
                        </span>
                      </div>

                      <h3 className="text-white fw-bold fs-5 mb-2">{peticion.titulo}</h3>
                      {peticion.descripcion && (
                        <p className="text-secondary small mb-3">{peticion.descripcion}</p>
                      )}

                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <button
                          type="button"
                          className={`btn btn-sm fw-semibold ${peticion.miVoto === 'SI' ? 'btn-success' : 'btn-outline-success'}`}
                          onClick={() => void manejarVoto(peticion, 'SI')}
                        >
                          <i className="fa-solid fa-thumbs-up me-1" aria-hidden="true" />
                          Sí ({peticion.votosSi})
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm fw-semibold ${peticion.miVoto === 'NO' ? 'btn-danger' : 'btn-outline-danger'}`}
                          onClick={() => void manejarVoto(peticion, 'NO')}
                        >
                          <i className="fa-solid fa-thumbs-down me-1" aria-hidden="true" />
                          No ({peticion.votosNo})
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary ms-auto"
                          onClick={() => setAbiertosComentarios(prev => ({
                            ...prev,
                            [peticion.id]: !prev[peticion.id],
                          }))}
                        >
                          <i className="fa-regular fa-comments me-1" aria-hidden="true" />
                          Comentarios ({peticion.comentarios.length})
                        </button>
                      </div>
                    </div>
                  </div>

                  {comentariosVisibles && (
                    <div className="mt-3 pt-3 border-top border-secondary border-opacity-25">
                      <div className="d-flex flex-column gap-2 mb-3">
                        {peticion.comentarios.length === 0 ? (
                          <p className="text-secondary extra-small mb-0">Aún no hay comentarios. ¡Sé el primero en opinar!</p>
                        ) : (
                          peticion.comentarios.map(com => (
                            <div key={com.id} className="p-2 px-3 rounded-3" style={{ background: '#0d0e1a' }}>
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="text-accent fw-semibold extra-small">{com.autor}</span>
                                <span className="request-meta">{com.fecha}</span>
                              </div>
                              <p className="text-light small mb-0">{com.contenido}</p>
                            </div>
                          ))
                        )}
                      </div>

                      {usuarioAutenticado ? (
                        <form onSubmit={e => void manejarEnviarComentario(e, peticion.id)} className="d-flex gap-2">
                          <input
                            type="text"
                            className="form-control form-control-sm bg-dark text-white border-secondary"
                            placeholder="Escribe un comentario..."
                            value={nuevoComentario[peticion.id] ?? ''}
                            onChange={e => setNuevoComentario(prev => ({
                              ...prev,
                              [peticion.id]: e.target.value,
                            }))}
                            maxLength={300}
                          />
                          <button type="submit" className="btn-magenta btn-sm px-3">
                            Comentar
                          </button>
                        </form>
                      ) : (
                        <p className="text-secondary extra-small mb-0">
                          <Link to="/login" className="text-accent">Inicia sesión</Link> para dejar un comentario.
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <aside className="col-12 col-lg-4">
          <div className="roadmap-form-card p-4 sticky-top" style={{ top: '110px', zIndex: 1 }}>
            <h2 className="fw-bold text-white mb-2 fs-5">Proponer un manga</h2>
            <p className="text-secondary small mb-4">
              Sube una portada referencial y deja que la comunidad vote si debemos traerlo.
            </p>

            {!usuarioAutenticado ? (
              <div className="text-center py-3">
                <p className="text-secondary small mb-3">Necesitas una cuenta activa para publicar peticiones.</p>
                <Link to="/login" className="btn-magenta d-inline-block">Iniciar sesión</Link>
              </div>
            ) : (
              <form onSubmit={e => void manejarCrearPeticion(e)} noValidate>
                <div className="mb-3">
                  <label className="form-label roadmap-form-label" htmlFor="comunidad-titulo">
                    Título del manga <span className="request-required">*</span>
                  </label>
                  <input
                    id="comunidad-titulo"
                    className="form-control roadmap-input"
                    type="text"
                    value={titulo}
                    onChange={e => setTitulo(e.target.value)}
                    placeholder="Ej: Vagabond"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label roadmap-form-label" htmlFor="comunidad-descripcion">
                    ¿Por qué debería estar en MangaFlow?
                  </label>
                  <textarea
                    id="comunidad-descripcion"
                    className="form-control roadmap-input roadmap-textarea"
                    rows={3}
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                    placeholder="Cuéntanos sobre la obra, editorial o edición..."
                    maxLength={500}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label roadmap-form-label" htmlFor="comunidad-imagen">
                    Imagen o portada <span className="request-optional">(opcional)</span>
                  </label>
                  <input
                    id="comunidad-imagen"
                    type="file"
                    accept="image/*"
                    className="form-control form-control-sm bg-dark text-white border-secondary"
                    onChange={manejarSeleccionImagen}
                  />
                  {previewImagen && (
                    <div className="mt-2 text-center">
                      <img
                        src={previewImagen}
                        alt="Vista previa"
                        className="rounded-3"
                        style={{ maxHeight: '140px', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                </div>

                <button className="btn-magenta w-100" type="submit" disabled={enviando}>
                  <i className="fa-solid fa-paper-plane me-2" aria-hidden="true" />
                  {enviando ? 'Publicando...' : 'Publicar petición'}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
};