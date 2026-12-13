import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { SesionUsuario } from '../data/sesion';
import { enviarContactoApi } from '../services/formulariosService';

interface ContactoProps {
  sesion?: SesionUsuario | null;
}

const urlMapa = 'https://www.google.com/maps/search/?api=1&query=Eurocentro%2C+Ahumada+85%2C+Santiago%2C+Chile';

const asuntosDisponibles = [
  'Consulta sobre pedido o despacho',
  'Retiro en tienda Eurocentro',
  'Disponibilidad de mangas / stock',
  'Puntos y recompensas',
  'Otro motivo',
];

export const Contacto = ({ sesion = null }: ContactoProps) => {
  const usuarioAutenticado = Boolean(sesion && !sesion.isGuest);
  const [nombre, setNombre] = useState(usuarioAutenticado ? (sesion?.nombre ?? '') : '');
  const [correo, setCorreo] = useState(usuarioAutenticado ? (sesion?.email ?? '') : '');
  const [telefono, setTelefono] = useState('');
  const [asunto, setAsunto] = useState(asuntosDisponibles[0]);
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setExito('');

    if (!nombre.trim() || !correo.trim() || !mensaje.trim()) {
      setError('Completa tu nombre, correo electrónico y el mensaje.');
      return;
    }

    setEnviando(true);
    try {
      await enviarContactoApi({
        personaId: typeof sesion?.personaId === 'number' ? sesion.personaId : undefined,
        nombre: nombre.trim(),
        correo: correo.trim(),
        telefono: telefono.trim() || undefined,
        asunto,
        mensaje: mensaje.trim(),
      });
      setMensaje('');
      setTelefono('');
      setExito('¡Mensaje enviado! Nuestro equipo te responderá a la brevedad.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar tu consulta. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container contact-page py-4 py-lg-5">
      <section className="contact-hero p-4 p-md-5 rounded-4 mb-4">
        <span className="about-section-label">Estamos cerca</span>
        <h1 className="text-white fw-bold display-5 mt-2 mb-3">Ven a encontrarnos.</h1>
        <p className="text-secondary mb-0">
          ¿Vienes por una recompensa, por tu próximo manga o tienes alguna consulta? Te esperamos en el corazón de Santiago o escríbenos directo aquí.
        </p>
      </section>

      <section className="row g-4 align-items-stretch mb-4" aria-label="Ubicación y retiro presencial">
        <div className="col-12 col-lg-7">
          <article className="contact-location-card h-100 p-4 p-md-5 rounded-4">
            <span className="contact-icon"><i className="fa-solid fa-location-dot" aria-hidden="true" /></span>
            <p className="about-section-label mt-4 mb-2">Nuestra ubicación</p>
            <h2 className="text-white fw-bold fs-3 mb-3">Eurocentro</h2>
            <address className="contact-address mb-4">
              Ahumada 85<br />
              Planta -1, Local 12<br />
              Santiago, Región Metropolitana
            </address>
            <a className="btn-magenta d-inline-flex align-items-center text-decoration-none" href={urlMapa} target="_blank" rel="noreferrer">
              <i className="fa-solid fa-map-location-dot me-2" aria-hidden="true" />
              Ver ubicación en el mapa
              <i className="fa-solid fa-arrow-up-right-from-square ms-2 small" aria-hidden="true" />
            </a>
          </article>
        </div>
        <div className="col-12 col-lg-5">
          <aside className="contact-pickup-card h-100 p-4 p-md-5 rounded-4">
            <i className="fa-solid fa-box-open contact-pickup-icon" aria-hidden="true" />
            <h2 className="text-white fw-bold fs-4 mt-3">Retiros presenciales</h2>
            <p className="text-secondary">
              Las recompensas del catálogo de puntos y los pedidos físicos se retiran presencialmente en nuestra ubicación.
            </p>
            <p className="contact-pickup-note mb-4">
              <i className="fa-solid fa-circle-info me-2" aria-hidden="true" />
              Recuerda revisar los detalles de tu compra y recompensa antes de venir.
            </p>
            <Link to="/puntos" className="contact-text-link">
              Ver recompensas <i className="fa-solid fa-arrow-right ms-1" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      <section className="card-panel p-4 p-md-5 rounded-4" aria-labelledby="contact-form-title">
        <div className="mb-4">
          <span className="about-section-label">Atención al lector</span>
          <h2 id="contact-form-title" className="text-white fw-bold fs-3 mt-1 mb-1">Envíanos un mensaje</h2>
          <p className="text-secondary small mb-0">
            Completa el formulario y tu solicitud quedará registrada en nuestro sistema de atención.
          </p>
        </div>

        {exito && (
          <div className="alert alert-success d-flex justify-content-between align-items-center" role="status">
            <span>{exito}</span>
            <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => setExito('')} />
          </div>
        )}

        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
            <span>{error}</span>
            <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => setError('')} />
          </div>
        )}

        <form onSubmit={e => void manejarEnvio(e)} noValidate>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label text-secondary small" htmlFor="contacto-nombre">Nombre *</label>
              <input
                id="contacto-nombre"
                type="text"
                className="form-control bg-dark text-white border-secondary"
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                required
                maxLength={100}
                placeholder="Tu nombre"
              />
            </div>

            <div className="col-md-3">
              <label className="form-label text-secondary small" htmlFor="contacto-correo">Correo electrónico *</label>
              <input
                id="contacto-correo"
                type="email"
                className="form-control bg-dark text-white border-secondary"
                value={correo}
                onChange={e => setCorreo(e.target.value)}
                required
                maxLength={100}
                placeholder="nombre@correo.cl"
              />
            </div>

            <div className="col-md-3">
              <label className="form-label text-secondary small" htmlFor="contacto-telefono">Teléfono (opcional)</label>
              <input
                id="contacto-telefono"
                type="tel"
                className="form-control bg-dark text-white border-secondary"
                value={telefono}
                onChange={e => setTelefono(e.target.value)}
                maxLength={30}
                placeholder="+56 9 1234 5678"
              />
            </div>

            <div className="col-md-3">
              <label className="form-label text-secondary small" htmlFor="contacto-asunto">Asunto</label>
              <select
                id="contacto-asunto"
                className="form-select bg-dark text-white border-secondary"
                value={asunto}
                onChange={e => setAsunto(e.target.value)}
              >
                {asuntosDisponibles.map(opcion => (
                  <option key={opcion} value={opcion}>{opcion}</option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label className="form-label text-secondary small" htmlFor="contacto-mensaje">Mensaje *</label>
              <textarea
                id="contacto-mensaje"
                className="form-control bg-dark text-white border-secondary"
                rows={4}
                value={mensaje}
                onChange={e => setMensaje(e.target.value)}
                required
                maxLength={1000}
                placeholder="Cuéntanos en qué podemos ayudarte..."
              />
            </div>

            <div className="col-12 text-end">
              <button type="submit" className="btn-magenta px-4" disabled={enviando}>
                <i className="fa-solid fa-paper-plane me-2" aria-hidden="true" />
                {enviando ? 'Enviando...' : 'Enviar consulta'}
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
};