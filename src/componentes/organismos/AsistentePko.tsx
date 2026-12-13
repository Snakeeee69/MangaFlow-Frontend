import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { MangaCatalogo } from '../../data/catalogo';
import { consultarPkoApi } from '../../services/catalogoService';

interface MensajeChat {
  id: string;
  emisor: 'pko' | 'usuario';
  texto: string;
}

interface AsistentePkoProps {
  mangas: MangaCatalogo[];
}

export const AsistentePko = ({ mangas }: AsistentePkoProps) => {
  const [abierto, setAbierto] = useState(false);
  const [entrada, setEntrada] = useState('');
  const [escribiendo, setEscribiendo] = useState(false);
  const [mensajes, setMensajes] = useState<MensajeChat[]>([
    {
      id: 'bienvenida',
      emisor: 'pko',
      texto: '¡H-hola! ¡Soy P-KO! 🌱✨\n¡Ya dejé la regadera a un lado (sin mojar ningún manga, ¡lo prometo!) y estoy lista para ayudarte! Pregúntame por precios, stock en vivo, recomendaciones o retiros en Eurocentro.',
    },
  ]);

  const finChatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (abierto) {
      finChatRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [mensajes, escribiendo, abierto]);

  const respuestaRespaldoLocal = (pregunta: string): string => {
    const q = pregunta.toLocaleLowerCase('es');
    const mangaEncontrado = mangas.find(m => q.includes(m.titulo.toLocaleLowerCase('es')));
    if (mangaEncontrado) {
      const stockTexto = mangaEncontrado.esDigitalOnly
        ? 'disponible en formato digital ($2.300)'
        : `a $${mangaEncontrado.precio.toLocaleString('es-CL')} (stock físico: ${mangaEncontrado.stock ?? 0} unid.)`;
      return `¡Aquí está! Tenemos "${mangaEncontrado.titulo}" (${mangaEncontrado.demografia}) ${stockTexto}. ✨`;
    }
    if (q.includes('punto') || q.includes('canje')) {
      return '¡Ganas 10 puntos por cada $1.000 en compras físicas o trayendo mangas usados en buen estado a Eurocentro (Ahumada 85, Local 12)! 🌱';
    }
    if (q.includes('cupon') || q.includes('cupón') || q.includes('digital')) {
      return '¡Cada tomo digital cuesta $2.300 y te regala un cupón de $2.300 de descuento para tu próxima compra de manga físico! 📚✨';
    }
    if (q.includes('ubicacion') || q.includes('ubicación') || q.includes('tienda') || q.includes('retiro')) {
      return '¡Nuestra tienda y punto de retiro está en Ahumada 85, Eurocentro, Santiago (Planta -1, Local 12)! ¡Te esperamos! 🏪';
    }
    return '¡Uwaa, perdón! Casi me tropiezo buscando 😅 Pregúntame por disponibilidad de mangas, puntos, cupones digitales o retiros en Eurocentro.';
  };

  const enviarMensaje = async (textoPregunta: string) => {
    const limpio = textoPregunta.trim();
    if (!limpio || escribiendo) return;

    setMensajes(prev => [...prev, { id: `u-${Date.now()}-${Math.random()}`, emisor: 'usuario', texto: limpio }]);
    setEntrada('');
    setEscribiendo(true);

    try {
      const respuestaApi = await consultarPkoApi(limpio);
      setMensajes(prev => [...prev, { id: `p-${Date.now()}-${Math.random()}`, emisor: 'pko', texto: respuestaApi }]);
    } catch {
      const respaldo = respuestaRespaldoLocal(limpio);
      setMensajes(prev => [...prev, { id: `p-${Date.now()}-${Math.random()}`, emisor: 'pko', texto: respaldo }]);
    } finally {
      setEscribiendo(false);
    }
  };

  const manejarSubmit = (e: FormEvent) => {
    e.preventDefault();
    void enviarMensaje(entrada);
  };

  const reiniciarChat = () => {
    setMensajes([
      {
        id: 'bienvenida',
        emisor: 'pko',
        texto: '¡Listo, ya ordené todo de nuevo! ✨ ¿Qué manga o consulta quieres que revisemos ahora?',
      },
    ]);
  };

  return (
    <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1060 }}>
      {abierto && (
        <section
          className="card-panel shadow-lg mb-3 d-flex flex-column overflow-hidden rounded-4"
          style={{ width: 'min(370px, calc(100vw - 2rem))', height: '470px', borderColor: 'var(--accent)' }}
          aria-label="Chat con P-KO"
        >
          <header
            className="p-3 d-flex align-items-center justify-content-between flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #a100ff, #c026d3)' }}
          >
            <div className="d-flex align-items-center gap-2 text-white">
              <i className="fa-solid fa-seedling fs-5" aria-hidden="true" />
              <div>
                <strong className="d-block lh-1">P-KO Asistente</strong>
                <span className="extra-small opacity-75">En línea · ¡A tu servicio!</span>
              </div>
            </div>
            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="btn btn-sm text-white opacity-75"
                onClick={reiniciarChat}
                title="Limpiar conversación"
                aria-label="Limpiar conversación"
              >
                <i className="fa-solid fa-rotate-right" />
              </button>
              <button
                type="button"
                className="btn btn-sm text-white"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar P-KO"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
          </header>

          <div
            className="flex-grow-1 p-3 d-flex flex-column gap-2"
            style={{ background: '#0d0e18', overflowY: 'auto', minHeight: 0 }}
          >
            {mensajes.map(m => (
              <div
                key={m.id}
                className={`p-2 px-3 rounded-3 small ${m.emisor === 'usuario' ? 'align-self-end text-white' : 'align-self-start text-light'}`}
                style={{
                  maxWidth: '85%',
                  whiteSpace: 'pre-line',
                  wordBreak: 'break-word',
                  background: m.emisor === 'usuario' ? 'var(--accent-bright)' : '#1b1d2e',
                  border: m.emisor === 'pko' ? '1px solid rgba(255,255,255,0.08)' : 'none',
                }}
              >
                {m.texto}
              </div>
            ))}
            {escribiendo && (
              <div className="align-self-start text-secondary extra-small px-2">
                ¡P-KO está corriendo a revisar las estanterías...! 💦
              </div>
            )}
            <div ref={finChatRef} />
          </div>

          <div
            className="px-2 pt-2 pb-1 d-flex gap-1 flex-shrink-0"
            style={{ background: '#12131f', overflowX: 'auto' }}
          >
            {['¿Qué mangas recomiendas?', '¿Cómo funcionan los puntos?', '¿Dónde retiran?'].map(sug => (
              <button
                key={sug}
                type="button"
                className="btn btn-sm btn-outline-secondary text-nowrap py-1 px-2"
                style={{ fontSize: '0.7rem' }}
                onClick={() => void enviarMensaje(sug)}
                disabled={escribiendo}
              >
                {sug}
              </button>
            ))}
          </div>

          <form onSubmit={manejarSubmit} className="p-2 d-flex gap-2 flex-shrink-0" style={{ background: '#12131f' }}>
            <input
              type="text"
              className="form-control form-control-sm bg-dark text-white border-secondary"
              placeholder="Pregúntale algo a P-KO..."
              value={entrada}
              onChange={e => setEntrada(e.target.value)}
              maxLength={300}
            />
            <button type="submit" className="btn-magenta px-3 py-1" disabled={escribiendo || !entrada.trim()}>
              <i className="fa-solid fa-paper-plane" />
            </button>
          </form>
        </section>
      )}

      <div className="d-flex justify-content-end">
        <button
          type="button"
          onClick={() => setAbierto(v => !v)}
          className="btn-magenta rounded-pill shadow-lg d-flex align-items-center gap-2 px-3 py-2"
          aria-label="Abrir asistente P-KO"
        >
          <i className="fa-solid fa-seedling fs-5" />
          <span className="fw-bold">P-KO</span>
        </button>
      </div>
    </div>
  );
};