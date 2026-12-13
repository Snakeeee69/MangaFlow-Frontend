const hojaRuta = [
  {
    icono: 'fa-robot',
    version: 'v1.2 IA',
    titulo: 'Asistente IA "P-ko"',
    descripcion: 'Un asistente inteligente capacitado para dar recomendaciones personalizadas, guiarte en el orden de lectura correcto de sagas complejas y comparar ediciones de tomos.',
    estado: 'En desarrollo',
    iconoEstado: 'fa-regular fa-clock',
  },
  {
    icono: 'fa-heart',
    version: 'v1.1 Kaguya',
    titulo: 'Lista de Deseos Inteligente',
    descripcion: 'Guarda tus tomos pendientes, recibe alertas automáticas de reposición de stock, notificaciones de preventas y calcula cuánto te falta para completar tu colección.',
    estado: 'Diseño funcional',
    iconoEstado: 'fa-solid fa-spinner',
  },
  {
    icono: 'fa-trophy',
    version: 'v1.4 Logros',
    titulo: 'Sistema de Logros e Insignias',
    descripcion: 'Desbloquea logros estilo plataforma de videojuegos al completar colecciones de mangas, realizar lecturas continuas o participar en intercambios de tomos usados.',
    estado: 'Planificado',
    iconoEstado: 'fa-regular fa-calendar',
  },
  {
    icono: 'fa-users-gear',
    version: 'v2.0 Comunidad',
    titulo: 'Marketplace & Comunidad',
    descripcion: 'Publica reseñas, califica obras, sigue a otros coleccionistas e intercambia o compra mangas usados directamente entre usuarios bajo nuestro sistema de certificación.',
    estado: 'Expansión futura',
    iconoEstado: 'fa-solid fa-box-archive',
  },
  {
    icono: 'fa-chart-pie',
    version: 'v1.3 Stats',
    titulo: 'Estadísticas del Coleccionista',
    descripcion: 'Obtén métricas de lectura, porcentaje de mangas leídos, autores favoritos, tiempo invertido y valoración estimada de tu biblioteca física y digital.',
    estado: 'Planificado',
    iconoEstado: 'fa-solid fa-chart-line',
  },
  {
    icono: 'fa-mobile-screen-button',
    version: 'v2.1 Mobile',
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
        Estamos trabajando para llevar la experiencia de MangaFlow al siguiente nivel.
        Revisa las características que se integrarán próximamente a la plataforma.
      </p>
    </header>

    <section className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4" aria-label="Próximas mejoras">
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
              <span>Estado: {mejora.estado}</span>
              <i className={mejora.iconoEstado} aria-hidden="true" />
            </div>
          </article>
        </div>
      ))}
    </section>
  </main>
);