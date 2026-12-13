const hojaRuta = [
  {
    icono: 'fa-robot',
    version: 'v1.2 IA',
    titulo: 'Asistente IA "P-ko"',
    descripcion: 'Asistente inteligente conectado al catálogo en tiempo real para recomendar mangas, consultar stock, precios, tomos y resolver dudas de la tienda.',
    estado: 'Implementado',
    iconoEstado: 'fa-solid fa-circle-check text-success',
  },
  {
    icono: 'fa-users-gear',
    version: 'v1.3 Comunidad',
    titulo: 'Comunidad & Noticias',
    descripcion: 'Espacio activo para sugerir nuevos mangas al catálogo, votar peticiones de otros lectores, comentar y leer noticias actualizadas del mundo manga.',
    estado: 'Implementado',
    iconoEstado: 'fa-solid fa-circle-check text-success',
  },
  {
    icono: 'fa-heart',
    version: 'v1.4 Kaguya',
    titulo: 'Lista de Deseos Inteligente',
    descripcion: 'Guarda tus tomos pendientes, recibe alertas automáticas de reposición de stock, notificaciones de preventas y calcula cuánto te falta para completar tu colección.',
    estado: 'En desarrollo',
    iconoEstado: 'fa-regular fa-clock',
  },
  {
    icono: 'fa-trophy',
    version: 'v1.5 Logros',
    titulo: 'Sistema de Logros e Insignias',
    descripcion: 'Desbloquea logros estilo plataforma de videojuegos al completar colecciones de mangas, realizar lecturas continuas o participar activamente en la comunidad.',
    estado: 'Planificado',
    iconoEstado: 'fa-regular fa-calendar',
  },
  {
    icono: 'fa-chart-pie',
    version: 'v1.6 Stats',
    titulo: 'Estadísticas del Coleccionista',
    descripcion: 'Obtén métricas de lectura, porcentaje de mangas leídos, autores favoritos, tiempo invertido y valoración estimada de tu biblioteca física y digital.',
    estado: 'Planificado',
    iconoEstado: 'fa-solid fa-chart-line',
  },
  {
    icono: 'fa-mobile-screen-button',
    version: 'v2.0 Mobile',
    titulo: 'Integraciones Sync & App',
    descripcion: 'Sincronización directa con AniList/MyAnimeList, notificaciones push para preventas y aplicación móvil con modo de lectura offline para tus tomos digitales.',
    estado: 'Expansión futura',
    iconoEstado: 'fa-solid fa-arrows-rotate',
  },
];

export const Proximamente = () => (
  <main className="container roadmap-page py-4 py-lg-5">
    <header className="text-center mb-5">
      <span className="roadmap-eyebrow badge px-3 py-2 rounded-pill fw-bold text-uppercase mb-3">
        Hoja de ruta &amp; upgrades
      </span>
      <p className="roadmap-intro text-secondary mx-auto mb-0">
        Conoce las últimas funcionalidades integradas en MangaFlow y las próximas mejoras
        que seguimos desarrollando para llevar tu colección al siguiente nivel.
      </p>
    </header>

    <section className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4" aria-label="Hoja de ruta de mejoras">
      {hojaRuta.map(mejora => (
        <div className="col" key={mejora.version}>
          <article className="roadmap-card h-100 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="roadmap-icon">
                <i className={`fa-solid ${mejora.icono} fs-4`} aria-hidden="true" />
              </span>
              <span className="roadmap-version badge px-2 py-1 rounded-3">{mejora.version}</span>
            </div>
            <h2 className="fw-bold text-white mb-2 fs-5">{mejora.titulo}</h2>
            <p className="text-secondary small mb-4">{mejora.descripcion}</p>
            <div className="roadmap-status mt-auto d-flex justify-content-between align-items-center text-secondary small pt-3">
              <span className={mejora.estado === 'Implementado' ? 'text-success fw-semibold' : ''}>
                Estado: {mejora.estado}
              </span>
              <i className={mejora.iconoEstado} aria-hidden="true" />
            </div>
          </article>
        </div>
      ))}
    </section>
  </main>
);