import { useState } from 'react';
import { esAdminSesion, esTrabajadorSesion, type SesionUsuario } from '../../data/sesion';

const enlaces = [
  { texto: 'Inicio', href: '#/inicio', pagina: 'inicio' },
  { texto: 'Catálogo', href: '#/catalogo', pagina: 'catalogo' },
  { texto: 'Noticias', href: '#/noticias', pagina: 'noticias', nuevo: true },
  { texto: 'Comunidad', href: '#/comunidad', pagina: 'comunidad' },
  { texto: 'Puntos y recompensas', href: '#/puntos', pagina: 'puntos' },
  { texto: 'Editoriales', href: '#/editoriales', pagina: 'editoriales' },
  { texto: 'Mi Biblioteca', href: '#/biblioteca', pagina: 'biblioteca' },
  { texto: 'Próximamente', href: '#/proximamente', pagina: 'proximamente' },
  { texto: 'Mi cuenta', href: '#/cuenta', pagina: 'cuenta' },
];

export type PaginaActiva =
  | 'inicio'
  | 'catalogo'
  | 'noticias'
  | 'comunidad'
  | 'puntos'
  | 'editoriales'
  | 'biblioteca'
  | 'proximamente'
  | 'cuenta'
  | 'carrito'
  | 'admin';

interface CabeceraProps {
  cantidadCarrito: number;
  paginaActiva: PaginaActiva;
  sesion: SesionUsuario | null;
  alCerrarSesion: () => void;
}

export const Cabecera = ({ cantidadCarrito, paginaActiva, sesion, alCerrarSesion }: CabeceraProps) => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const usuarioAutenticado = Boolean(sesion && !sesion.isGuest);

  return (
    <>
      <header className="app-header text-center py-3 py-md-4">
        <div className="container">
          <a href="#/inicio" className="text-decoration-none">
            <span className="brand-logo d-inline-flex align-items-center justify-content-center mb-2">
              <img src="/images/logo/logoMangaFlow.png" alt="Logo MangaFlow" />
            </span>
            <h1 className="brand-title fs-2 fw-bold text-white mb-1">
              Manga<span>Flow</span>
            </h1>
          </a>
          <p className="text-secondary small mb-0">
            Compra mangas físicos y digitales, acumula puntos y accede a beneficios exclusivos.
          </p>
        </div>
      </header>

      <nav className="app-navbar px-3 px-lg-4 py-2 py-lg-3" aria-label="Navegación principal">
        <div className="container-fluid nav-container">
          <button
            type="button"
            className="mobile-menu-button"
            aria-expanded={menuAbierto}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuAbierto(abierto => !abierto)}
          >
            <i className={`fa-solid ${menuAbierto ? 'fa-xmark' : 'fa-bars'}`} aria-hidden="true" />
          </button>

          <div className={`nav-collapse ${menuAbierto ? 'open' : ''}`}>
            <ul className="navbar-nav nav-links align-items-center gap-1 gap-lg-2 me-lg-4">
              {enlaces.map(enlace => (
                <li className="nav-item position-relative" key={enlace.texto}>
                  <a
                    className={`nav-link-mf ${enlace.pagina === paginaActiva ? 'active' : ''}`}
                    href={enlace.href}
                    onClick={() => setMenuAbierto(false)}
                  >
                    {enlace.texto}
                    {enlace.nuevo && <span className="badge ms-1 bg-magenta">NEW</span>}
                  </a>
                </li>
              ))}
              {(esAdminSesion(sesion) || esTrabajadorSesion(sesion)) && (
                <li className="nav-item">
                  <a
                    className={`nav-link-mf ${paginaActiva === 'admin' ? 'active' : ''}`}
                    href="#/admin"
                    onClick={() => setMenuAbierto(false)}
                  >
                    <i className="fa-solid fa-shield-halved me-1" aria-hidden="true" />
                    {esAdminSesion(sesion) ? 'Panel admin' : 'Panel personal'}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="header-actions d-flex align-items-center gap-2">
            <span className="user-badge badge px-2 px-sm-3 py-2 rounded-3">
              {sesion?.nombre || (sesion?.isGuest ? 'Invitado' : 'Sin sesión')}
            </span>
            {usuarioAutenticado ? (
              <button
                className="header-icon-button"
                type="button"
                onClick={alCerrarSesion}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
              >
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
              </button>
            ) : (
              <a className="header-icon-button" href="#/login" aria-label="Iniciar sesión" title="Iniciar sesión">
                <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />
              </a>
            )}
            <a className="header-icon-button position-relative" href="#/carrito" aria-label="Carrito" title="Carrito">
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
              <span className="cart-count">{cantidadCarrito}</span>
            </a>
          </div>
        </div>
      </nav>
    </>
  );
};