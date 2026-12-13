import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { esAdminSesion, esTrabajadorSesion, type SesionUsuario } from '../data/sesion';
import {
  comentarNoticiaApi,
  crearNoticiaApi,
  obtenerNoticiasApi,
  type NoticiaAnime,
} from '../services/catalogoService';

interface NoticiasProps {
  sesion: SesionUsuario | null;
}

interface ComentarioNoticia {
  id: number;
  autor: string;
  texto: string;
  fecha: string;
}

const noticiasSemilla: NoticiaAnime[] = [
  {
    id: 1,
    titulo: 'Gachiakuta vuelve en 2027: Rudo sobrevivió a la basura, pero todavía le falta descubrir la verdad',
    resumen: 'El nuevo tráiler de la segunda temporada anticipa enemigos más poderosos y confirma su regreso a Crunchyroll.',
    contenido: 'Arrojaron a Rudo al mismo lugar donde terminaba toda la basura de su mundo, convencidos de que jamás volverían a verlo. Sin embargo, nuestro protagonista no solamente consiguió sobrevivir, sino que cada vez está más cerca de descubrir los secretos de quienes lo condenaron. Los responsables de Gachiakuta presentaron un nuevo tráiler promocional de su segunda temporada, confirmando que se estrenará en 2027, tanto en la televisión japonesa como a través de Crunchyroll.\n\nEl avance incluye escenas inéditas y nuevos diálogos de los personajes, señalando que la información será uno de los elementos centrales de esta segunda temporada. En el video podemos escuchar a Rudo solicitando ayuda, mientras Enjin le pregunta si está dispuesto a arriesgar su integridad para conseguir lo que busca.\n\n## Rudo tendrá que descubrir los secretos del mundo que lo desechó\n\nPara quienes todavía no conocen la franquicia, la historia sigue a Rudo, un muchacho que vive en los barrios marginales de una ciudad flotante conocida como la Esfera. Tras ser acusado injustamente, es arrojado al abismo donde descubre que su peculiar relación con los objetos desechados le otorga una habilidad extraordinaria para convertirlos en poderosas armas.\n\n## Gachiakuta regresará después de una primera temporada premiada\n\nProducida por BONES FILM, la primera temporada destacó por trasladar fielmente las ilustraciones de Kei Urana y los diseños de grafiti de Hideyoshi Andou, llevándose tres reconocimientos en los Crunchyroll Anime Awards 2026: Mejor Serie Nueva, Mejor Diseño de Personajes y Mejor Arte de Fondos.\n\n## El manga también regresó después de tres meses de pausa\n\nPor otra parte, los lectores de la obra original también recibieron buenas noticias: el manga de Gachiakuta retomó su serialización en la revista Weekly Shonen Magazine de Kodansha tras una breve pausa de investigación, contando actualmente con 19 volúmenes recopilatorios en Japón.',
    categoria: 'Anime',
    imagen: '/images/noticias/gachiakuta.jpg',
    fechaPublicacion: '8 de diciembre de 2026',
    autor: 'Mirukaru',
  },
  {
    id: 2,
    titulo: 'Yancha Gal no Anjou-san tendrá anime: ¡nueve años esperando ver a esta gyaru hacer sonrojar a Seto!',
    resumen: 'El propio Yuichi Katou confirmó la adaptación de su comedia romántica, que ya cuenta con 18 volúmenes publicados.',
    contenido: 'Mientras otras chicas como Nagatoro, Takagi y Uzaki ya tuvieron la oportunidad de conquistar la televisión japonesa, todavía quedaba una particularmente traviesa esperando su turno. El mangaka Yuichi Katou confirmó que Yancha Gal no Anjou-san (Anjo the Mischievous Gal) tendrá una adaptación al anime, una noticia que llega después de más de nueve años de publicación.\n\nEl anuncio fue realizado por el propio autor a través de sus redes sociales, aprovechando el lanzamiento del décimo octavo volumen recopilatorio de la obra, adelantando que los próximos detalles sobre el estudio de animación y el reparto de voces se revelarán en la revista Young King.\n\n## Una comedia romántica que va más allá de las bromas\n\nLa historia sigue a Seto, un estudiante de preparatoria responsable y reservado que normalmente pasa desapercibido, y a Anna Anjou, una popular y extrovertida gyaru que disfruta ponerlo nervioso constantemente. Conforme avanza el manga, la relación entre ambos experimenta un desarrollo romántico progresivo lleno de momentos sinceros.\n\n## Un manga que llevaba años entre las peticiones de los aficionados\n\nYancha Gal no Anjou-san comenzó su serialización profesional en agosto de 2017 en la revista Young King de Shonengahosha, obteniendo el octavo puesto en los Tsutaya Comic Awards 2020 y múltiples nominaciones en la encuesta Manga We Want to See Animated de AnimeJapan. Su volumen número 18 sale a la venta en formato impreso el 14 de diciembre de 2026.',
    categoria: 'Manga',
    imagen: '/images/noticias/yancha-gal.jpg',
    fechaPublicacion: '12 de diciembre de 2026',
    autor: 'Mirukaru',
  },
  {
    id: 3,
    titulo: 'Crunchyroll confirma el estreno internacional de la película de The Apothecary Diaries para marzo',
    resumen: 'The Apothecary Diaries: The Late Lady’s Treasure llegará a cines de Latinoamérica y Norteamérica con subtítulos y doblaje.',
    contenido: 'Crunchyroll anunció las fechas de estreno en cines para The Apothecary Diaries: The Late Lady’s Treasure, la nueva película basada en la popular saga de novelas ligeras de Hyuganatsu y Touko Shino. En Latinoamérica —incluyendo Chile, Argentina, México, Perú y Colombia— la cinta se estrenará en cines el 25 de marzo, un día antes que en Estados Unidos, Canadá y España.\n\n## Una historia completamente nueva escrita por Hyuganatsu\n\nUno de los grandes atractivos de esta producción es que contará con una historia original escrita por la propia Hyuganatsu. En esta ocasión, Maomao y Jinshi viajan al lugar de origen de una concubina que murió hace cinco años dentro del harén imperial para devolver sus restos a su tierra natal, enfrentándose en el camino a piratas, tesoros ocultos y secretos de la corte.\n\n## Kenshi Yonezu pondrá el tema principal\n\nLa canción principal de la película será "Haru ga Tomori", interpretada por el reconocido cantautor Kenshi Yonezu. Además, el elenco suma a Mariya Ise, Kenshō Ono y Miyuki Sawashiro como nuevos personajes clave dentro de esta intriga palaciega.',
    categoria: 'Anime',
    imagen: '/images/noticias/crunchyroll_confirma.jpg',
    fechaPublicacion: '11 de diciembre de 2026',
    autor: 'Mirukaru',
  },
  {
    id: 4,
    titulo: 'Shangri-La Frontier vuelve en enero con seis meses de anime, pero Sunraku cambiará de videojuego',
    resumen: 'La tercera temporada llevará a Sunraku a un torneo de lucha virtual y contará con música de Porno Graffitti y HALVES.',
    contenido: 'Después de enfrentarse a algunos de los monstruos más poderosos de Shangri-La Frontier, Sunraku ha decidido tomarse un pequeño descanso para demostrar sus habilidades en un videojuego completamente diferente. Los responsables del anime presentaron el tráiler principal de su tercera temporada, que se estrena el 10 de enero de 2027 durante dos bloques consecutivos (seis meses de emisión) a través de Crunchyroll.\n\n## Sunraku dejará Shangri-La Frontier para enfrentarse a jugadores profesionales\n\nInvitado por Oikatzo, Rakuro Hizutome participará junto a Arthur Pencilgon en el Global Game Competition (GGC), compitiendo en Galaxia Heroes: Chaos, un juego de lucha en realidad virtual. Allí se medirán ante el poderoso equipo estadounidense Star Rain bajo nuevas identidades, dejando temporalmente su característica máscara de pájaro.\n\n## Porno Graffitti y HALVES pondrán música a la tercera temporada\n\nEl nuevo tema de apertura será "THE WAY OF THE WOLF", interpretado por Porno Graffitti (conocidos por openings de Fullmetal Alchemist y My Hero Academia), mientras que HALVES estará a cargo del ending titulado "Laggy". La animación continuará en manos de los estudios C2C.',
    categoria: 'Cultura Otaku',
    imagen: '/images/noticias/shangri_la.jpg',
    fechaPublicacion: '8 de diciembre de 2026',
    autor: 'Ryo',
  },
  {
    id: 5,
    titulo: 'Fallece Jun Maeda a los 51 años, el genio detrás de Clannad y Angel Beats!',
    resumen: 'El guionista, compositor y cofundador de Key deja un legado eterno que marcó a generaciones de fanáticos del anime.',
    contenido: 'Hay historias que terminan cuando aparecen los créditos finales y otras que permanecen con nosotros durante el resto de nuestras vidas. Jun Maeda dedicó buena parte de su carrera a escribir estas últimas. La compañía Visual Arts/Key confirmó que el reconocido guionista, compositor y cofundador de Key falleció el 28 de noviembre de 2026 a los 51 años.\n\n## El hombre que nos hizo llorar con Clannad, Air y Little Busters!\n\nNacido el 3 de enero de 1975, Jun Maeda construyó la identidad emocional de Key con obras fundamentales como Kanon (1999), Air (2000), Clannad (2004) y Little Busters! (2007). Su capacidad para entrelazar la música con la narrativa dio vida a piezas inolvidables como "Dango Daikazoku", convirtiendo Clannad: After Story en un referente absoluto.\n\n## Angel Beats! y Charlotte llevaron su talento directamente al anime\n\nMás allá de las novelas visuales, Maeda escribió y compuso la música de animes originales como Angel Beats! (2010), Charlotte (2015) y Summer Pockets, además de liderar la historia de Heaven Burns Red. Visual Arts confirmó que dejó composiciones musicales terminadas que serán compartidas progresivamente con sus seguidores.',
    categoria: 'Cultura Otaku',
    imagen: '/images/noticias/jun_maeda.jpg',
    fechaPublicacion: '8 de diciembre de 2026',
    autor: 'Aiko',
  },
];

const categoriasKudasai = ['Todas', 'Anime', 'Manga', 'Cultura Otaku', 'Live-Action'];

export const Noticias = ({ sesion }: NoticiasProps) => {
  const [noticias, setNoticias] = useState<NoticiaAnime[]>(noticiasSemilla);
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [articuloActivo, setArticuloActivo] = useState<NoticiaAnime | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [comentariosPorNoticia, setComentariosPorNoticia] = useState<Record<number, ComentarioNoticia[]>>({
    1: [
      {
        id: 1,
        autor: 'Alnuyn',
        texto: '¡Qué sorpresa! Voy a disfrutar mucho esta segunda temporada el próximo año.',
        fecha: 'Hace 5 horas',
      },
      {
        id: 2,
        autor: 'MAYDAY',
        texto: 'El arte y las peleas de los Limpiadores son brutales, ojalá traigan más tomos físicos a MangaFlow.',
        fecha: 'Hace 4 horas',
      },
    ],
    2: [
      {
        id: 3,
        autor: 'Agni_Yoruichi',
        texto: 'Ya era hora después de 9 años de espera, ¡qué ganas de ver a Anjou animada!',
        fecha: 'Hace 10 horas',
      },
    ],
    5: [
      {
        id: 4,
        autor: 'CoinSpark',
        texto: 'QEPD gran maestro. Clannad y Angel Beats! marcaron mi vida para siempre.',
        fecha: 'Hace 6 horas',
      },
    ],
  });
  const [nuevoComentario, setNuevoComentario] = useState('');

  const [titulo, setTitulo] = useState('');
  const [resumen, setResumen] = useState('');
  const [contenido, setContenido] = useState('');
  const [categoria, setCategoria] = useState('Anime');
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [previewImagen, setPreviewImagen] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [publicando, setPublicando] = useState(false);

  const puedePublicar = esAdminSesion(sesion) || esTrabajadorSesion(sesion);
  const usuarioAutenticado = Boolean(sesion && !sesion.isGuest);

  useEffect(() => {
    let cancelado = false;
    obtenerNoticiasApi()
      .then(lista => {
        if (!cancelado && lista.length > 0) {
          setNoticias(lista);
          const mapaComentarios: Record<number, ComentarioNoticia[]> = {};
          for (const n of lista) {
            if (Array.isArray(n.comentarios)) {
              mapaComentarios[n.id] = n.comentarios;
            }
          }
          if (Object.keys(mapaComentarios).length > 0) {
            setComentariosPorNoticia(prev => ({ ...prev, ...mapaComentarios }));
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, []);

  const abrirArticulo = (noticia: NoticiaAnime) => {
    setArticuloActivo(noticia);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const manejarImagen = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setArchivoImagen(file);
    setPreviewImagen(file ? URL.createObjectURL(file) : '');
  };

  const publicarNoticia = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!titulo.trim() || !resumen.trim()) {
      setError('Completa el titular y la bajada de la noticia.');
      return;
    }

    setPublicando(true);
    try {
      const formData = new FormData();
      formData.append('titulo', titulo.trim());
      formData.append('resumen', resumen.trim());
      formData.append('contenido', contenido.trim() || resumen.trim());
      formData.append('categoria', categoria);
      formData.append('autor', sesion?.nombre || 'Redacción MangaFlow');
      if (archivoImagen) formData.append('archivo', archivoImagen);

      const creada = await crearNoticiaApi(formData);
      setNoticias(prev => [creada, ...prev]);
    } catch {
      const f = new Date();
      const fechaTexto = f.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
      setNoticias(prev => [{
        id: Date.now(),
        titulo: titulo.trim(),
        resumen: resumen.trim(),
        contenido: contenido.trim() || resumen.trim(),
        categoria,
        imagen: previewImagen || '/images/logo/logoMangaFlow.png',
        fechaPublicacion: fechaTexto,
        autor: sesion?.nombre || 'Redacción MangaFlow',
      }, ...prev]);
    } finally {
      setPublicando(false);
      setTitulo('');
      setResumen('');
      setContenido('');
      setArchivoImagen(null);
      setPreviewImagen('');
      setMostrarFormulario(false);
      setMensaje('Noticia publicada en la portada.');
    }
  };

  const enviarComentario = async (e: FormEvent) => {
    e.preventDefault();
    if (!articuloActivo || !nuevoComentario.trim()) return;
    const autor = sesion?.nombre || sesion?.email?.split('@')[0] || 'Lector';
    const textoLimpio = nuevoComentario.trim();
    setNuevoComentario('');

    try {
      const actualizada = await comentarNoticiaApi(articuloActivo.id, autor, textoLimpio);
      if (Array.isArray(actualizada.comentarios)) {
        setComentariosPorNoticia(prev => ({
          ...prev,
          [articuloActivo.id]: actualizada.comentarios ?? [],
        }));
      }
    } catch {
      const comentario: ComentarioNoticia = {
        id: Date.now(),
        autor,
        texto: textoLimpio,
        fecha: 'Hace un momento',
      };
      setComentariosPorNoticia(prev => ({
        ...prev,
        [articuloActivo.id]: [...(prev[articuloActivo.id] ?? []), comentario],
      }));
    }
  };

  const noticiasFiltradas = noticias.filter(n => {
    const coincideCat = categoriaActiva === 'Todas' || n.categoria === categoriaActiva;
    const q = busqueda.trim().toLocaleLowerCase('es');
    const coincideTexto = !q
      || n.titulo.toLocaleLowerCase('es').includes(q)
      || n.resumen.toLocaleLowerCase('es').includes(q);
    return coincideCat && coincideTexto;
  });

  const renderizarCuerpoArticulo = (texto: string) => {
    return texto.split('\n\n').map((bloque, idx) => {
      if (bloque.startsWith('## ')) {
        return (
          <h2 key={idx} className="text-white fw-bold fs-4 mt-4 mb-3">
            {bloque.replace('## ', '')}
          </h2>
        );
      }
      return (
        <p key={idx} className="text-light mb-3" style={{ lineHeight: 1.85, fontSize: '1.02rem' }}>
          {bloque}
        </p>
      );
    });
  };

  const barraLateral = (
    <aside className="col-12 col-lg-4">
      <div className="d-flex flex-column gap-4 sticky-top" style={{ top: '110px', zIndex: 1 }}>
        <div className="card-panel p-4 rounded-4">
          <h3 className="text-white fw-bold fs-6 text-uppercase mb-3 d-flex align-items-center gap-2">
            <span className="section-heading-mark" aria-hidden="true" />
            Populares de la semana
          </h3>
          <div className="d-flex flex-column gap-3">
            {noticias.slice(0, 5).map((pop, i) => (
              <button
                key={pop.id}
                type="button"
                onClick={() => abrirArticulo(pop)}
                className="btn text-start p-0 d-flex align-items-start gap-3 border-0 bg-transparent"
              >
                <span className="fw-bold fs-5" style={{ color: 'var(--accent)', minWidth: '24px' }}>
                  {i + 1}
                </span>
                <img
                  src={pop.imagen}
                  alt=""
                  className="rounded-2 flex-shrink-0"
                  style={{ width: '64px', height: '64px', objectFit: 'cover' }}
                />
                <div className="min-w-0">
                  <span className="badge bg-purple mb-1" style={{ fontSize: '0.65rem' }}>{pop.categoria}</span>
                  <p className="text-white fw-semibold small mb-0" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {pop.titulo}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="card-panel p-4 rounded-4">
          <h3 className="text-white fw-bold fs-6 text-uppercase mb-3 d-flex align-items-center gap-2">
            <span className="section-heading-mark" aria-hidden="true" />
            Categorías
          </h3>
          <div className="d-flex flex-wrap gap-2">
            {categoriasKudasai.map(cat => (
              <button
                key={cat}
                type="button"
                className={`catalog-filter-chip ${categoriaActiva === cat ? 'selected' : ''}`}
                onClick={() => {
                  setCategoriaActiva(cat);
                  setArticuloActivo(null);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );

  if (articuloActivo) {
    const comentariosArticulo = comentariosPorNoticia[articuloActivo.id] ?? [];
    const relacionadas = noticias.filter(n => n.id !== articuloActivo.id).slice(0, 3);

    return (
      <main className="container py-4 py-lg-5">
        <nav aria-label="Ruta de navegación" className="mb-3 d-flex align-items-center gap-2 small text-secondary">
          <button
            type="button"
            className="btn btn-link p-0 text-accent text-decoration-none small fw-semibold"
            onClick={() => setArticuloActivo(null)}
          >
            <i className="fa-solid fa-arrow-left me-1" aria-hidden="true" />
            Noticias
          </button>
          <span>/</span>
          <span>{articuloActivo.categoria}</span>
        </nav>

        <div className="row g-4 g-lg-5">
          <article className="col-12 col-lg-8">
            <header className="mb-4">
              <span className="badge bg-magenta px-3 py-2 rounded-pill fw-bold text-uppercase mb-3">
                {articuloActivo.categoria}
              </span>
              <h1 className="text-white fw-bold display-6 mb-3" style={{ lineHeight: 1.25 }}>
                {articuloActivo.titulo}
              </h1>
              <p className="text-secondary fs-5 mb-3" style={{ lineHeight: 1.6 }}>
                {articuloActivo.resumen}
              </p>

              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 py-3 border-top border-bottom border-secondary border-opacity-25 small text-secondary">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold text-white"
                    style={{ width: '32px', height: '32px', background: 'var(--accent-bright)' }}
                  >
                    {articuloActivo.autor.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    Por <strong className="text-white">{articuloActivo.autor}</strong> · {articuloActivo.fechaPublicacion}
                  </span>
                </div>
                <span>
                  <i className="fa-regular fa-comment me-1 text-accent" aria-hidden="true" />
                  {comentariosArticulo.length} {comentariosArticulo.length === 1 ? 'Comentario' : 'Comentarios'}
                </span>
              </div>
            </header>

            <figure className="mb-4">
              <img
                src={articuloActivo.imagen}
                alt={articuloActivo.titulo}
                className="w-100 rounded-4"
                style={{ maxHeight: '440px', objectFit: 'cover', background: '#12131f' }}
                onError={ev => {
                  ev.currentTarget.onerror = null;
                  ev.currentTarget.src = '/images/logo/logoMangaFlow.png';
                }}
              />
            </figure>

            <div className="mb-5">
              {renderizarCuerpoArticulo(articuloActivo.contenido)}
            </div>

            <section className="mb-5 pt-4 border-top border-secondary border-opacity-25">
              <h3 className="text-white fw-bold fs-5 mb-3">Te podría interesar</h3>
              <div className="row row-cols-1 row-cols-md-3 g-3">
                {relacionadas.map(rel => (
                  <div className="col" key={rel.id}>
                    <article
                      className="card-panel h-100 overflow-hidden"
                      style={{ cursor: 'pointer' }}
                      onClick={() => abrirArticulo(rel)}
                    >
                      <img
                        src={rel.imagen}
                        alt={rel.titulo}
                        className="w-100"
                        style={{ height: '130px', objectFit: 'cover' }}
                      />
                      <div className="p-3">
                        <span className="badge bg-purple mb-1" style={{ fontSize: '0.65rem' }}>{rel.categoria}</span>
                        <h4 className="text-white fw-bold small mb-1">{rel.titulo}</h4>
                        <span className="request-meta">{rel.fechaPublicacion}</span>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-panel p-4 rounded-4">
              <h3 className="text-white fw-bold fs-5 mb-3">
                Déjanos un comentario ({comentariosArticulo.length})
              </h3>

              {usuarioAutenticado ? (
                <form onSubmit={e => void enviarComentario(e)} className="mb-4">
                  <textarea
                    className="form-control roadmap-input roadmap-textarea mb-2"
                    rows={3}
                    placeholder="Únete a la discusión sobre esta noticia..."
                    value={nuevoComentario}
                    onChange={e => setNuevoComentario(e.target.value)}
                    maxLength={400}
                  />
                  <div className="text-end">
                    <button type="submit" className="btn-magenta btn-sm px-4">
                      Publicar comentario
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-3 rounded-3 mb-4 text-center" style={{ background: '#0d0e18' }}>
                  <p className="text-secondary small mb-2">Inicia sesión para participar en los comentarios.</p>
                  <Link to="/login" className="btn-magenta btn-sm d-inline-block">Iniciar sesión</Link>
                </div>
              )}

              <div className="d-flex flex-column gap-3">
                {comentariosArticulo.length === 0 ? (
                  <p className="text-secondary small mb-0">Sé el primero en comentar esta noticia.</p>
                ) : (
                  comentariosArticulo.map(com => (
                    <div key={com.id} className="p-3 rounded-3" style={{ background: '#0d0e18' }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong className="text-accent small">{com.autor}</strong>
                        <span className="request-meta">{com.fecha}</span>
                      </div>
                      <p className="text-light small mb-0">{com.texto}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </article>

          {barraLateral}
        </div>
      </main>
    );
  }

  return (
    <main className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom border-secondary border-opacity-25">
        <div className="d-flex flex-wrap align-items-center gap-2">
          {categoriasKudasai.map(cat => (
            <button
              key={cat}
              type="button"
              className={`catalog-filter-chip ${categoriaActiva === cat ? 'selected' : ''}`}
              onClick={() => setCategoriaActiva(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="d-flex align-items-center gap-2">
          <input
            type="search"
            className="form-control form-control-sm catalog-search-input"
            placeholder="Buscar noticia..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            style={{ width: '210px' }}
          />
          {puedePublicar && (
            <button
              type="button"
              className="btn-magenta btn-sm text-nowrap"
              onClick={() => setMostrarFormulario(v => !v)}
            >
              <i className={`fa-solid ${mostrarFormulario ? 'fa-xmark' : 'fa-plus'} me-1`} aria-hidden="true" />
              {mostrarFormulario ? 'Cerrar' : 'Redactar'}
            </button>
          )}
        </div>
      </div>

      {mensaje && (
        <div className="alert alert-success d-flex justify-content-between align-items-center" role="status">
          <span>{mensaje}</span>
          <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => setMensaje('')} />
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => setError('')} />
        </div>
      )}

      {mostrarFormulario && puedePublicar && (
        <form onSubmit={e => void publicarNoticia(e)} className="roadmap-form-card p-4 mb-4">
          <h2 className="text-white fw-bold fs-5 mb-3">Publicar nuevo artículo</h2>
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label roadmap-form-label" htmlFor="noticia-titulo">Titular *</label>
              <input
                id="noticia-titulo"
                className="form-control roadmap-input"
                value={titulo}
                onChange={e => setTitulo(e.target.value)}
                required
                maxLength={140}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label roadmap-form-label" htmlFor="noticia-categoria">Categoría</label>
              <select
                id="noticia-categoria"
                className="form-select roadmap-input"
                value={categoria}
                onChange={e => setCategoria(e.target.value)}
              >
                {categoriasKudasai.filter(c => c !== 'Todas').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label roadmap-form-label" htmlFor="noticia-resumen">Bajada / Resumen *</label>
              <input
                id="noticia-resumen"
                className="form-control roadmap-input"
                value={resumen}
                onChange={e => setResumen(e.target.value)}
                required
                maxLength={240}
              />
            </div>
            <div className="col-12">
              <label className="form-label roadmap-form-label" htmlFor="noticia-contenido">
                Cuerpo del artículo (usa ## para subtítulos)
              </label>
              <textarea
                id="noticia-contenido"
                className="form-control roadmap-input roadmap-textarea"
                rows={5}
                value={contenido}
                onChange={e => setContenido(e.target.value)}
                maxLength={3000}
              />
            </div>
            <div className="col-12">
              <label className="form-label roadmap-form-label" htmlFor="noticia-imagen">Imagen principal</label>
              <input
                id="noticia-imagen"
                type="file"
                accept="image/*"
                className="form-control bg-dark text-white border-secondary"
                onChange={manejarImagen}
              />
              {previewImagen && (
                <img src={previewImagen} alt="Vista previa" className="rounded-3 mt-2" style={{ maxHeight: '140px' }} />
              )}
            </div>
            <div className="col-12 text-end">
              <button type="submit" className="btn-magenta" disabled={publicando}>
                {publicando ? 'Publicando...' : 'Publicar artículo'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="row g-4 g-lg-5">
        <div className="col-12 col-lg-8">
          <h1 className="section-heading text-white fw-bold fs-4 mb-4">
            <span className="section-heading-mark" aria-hidden="true" />
            Últimas Noticias
          </h1>

          {noticiasFiltradas.length === 0 ? (
            <div className="catalog-empty-state p-5 text-center">
              <p className="text-secondary mb-0">No se encontraron noticias con ese filtro.</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-4">
              {noticiasFiltradas.map((noticia, indice) => (
                indice === 0 ? (
                  <article
                    key={noticia.id}
                    className="card-panel overflow-hidden rounded-4"
                    style={{ cursor: 'pointer' }}
                    onClick={() => abrirArticulo(noticia)}
                  >
                    <div className="position-relative" style={{ height: '320px', background: '#090a12' }}>
                      <img
                        src={noticia.imagen}
                        alt={noticia.titulo}
                        className="w-100 h-100"
                        style={{ objectFit: 'cover' }}
                        onError={ev => {
                          ev.currentTarget.onerror = null;
                          ev.currentTarget.src = '/images/logo/logoMangaFlow.png';
                        }}
                      />
                      <span className="badge bg-magenta position-absolute top-0 start-0 m-3 px-3 py-2">
                        {noticia.categoria}
                      </span>
                    </div>
                    <div className="p-4">
                      <h2 className="text-white fw-bold fs-4 mb-2">{noticia.titulo}</h2>
                      <p className="text-secondary small mb-3">{noticia.resumen}</p>
                      <div className="d-flex justify-content-between align-items-center request-meta">
                        <span>Por <strong className="text-light">{noticia.autor}</strong> · {noticia.fechaPublicacion}</span>
                        <span className="text-accent fw-bold">Leer artículo →</span>
                      </div>
                    </div>
                  </article>
                ) : (
                  <article
                    key={noticia.id}
                    className="card-panel p-3 rounded-4 d-flex flex-column flex-sm-row gap-3 align-items-sm-center"
                    style={{ cursor: 'pointer' }}
                    onClick={() => abrirArticulo(noticia)}
                  >
                    <img
                      src={noticia.imagen}
                      alt={noticia.titulo}
                      className="rounded-3 flex-shrink-0"
                      style={{ width: '180px', height: '125px', objectFit: 'cover', background: '#090a12' }}
                      onError={ev => {
                        ev.currentTarget.onerror = null;
                        ev.currentTarget.src = '/images/logo/logoMangaFlow.png';
                      }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <span className="badge bg-purple mb-2">{noticia.categoria}</span>
                      <h2 className="text-white fw-bold fs-6 mb-2">{noticia.titulo}</h2>
                      <p className="text-secondary extra-small mb-2" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {noticia.resumen}
                      </p>
                      <div className="request-meta">
                        {noticia.fechaPublicacion} por <strong className="text-light">{noticia.autor}</strong>
                      </div>
                    </div>
                  </article>
                )
              ))}
            </div>
          )}
        </div>

        {barraLateral}
      </div>
    </main>
  );
};