import { cargarSesion } from '../data/sesion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8090';

export type EstadoFormulario = 'PENDIENTE' | 'LEIDO' | 'RESPONDIDO';

export interface FormularioContactoPayload {
  personaId?: number;
  nombre: string;
  correo: string;
  telefono?: string;
  asunto: string;
  mensaje: string;
}

export interface FormularioContactoResponse {
  id: number;
  nombre: string;
  correo: string;
  telefono?: string | null;
  asunto: string;
  mensaje: string;
  estado: EstadoFormulario;
  respuestaAdmin?: string | null;
  fechaCreacion: string;
  fechaActualizacion?: string;
}

export interface IntercambioPersonaPayload {
  personaId: number;
  serieTitulo: string;
  tomo: number;
  estadoConservacion: string;
  puntosAcreditados: number;
}

export interface IntercambioPersonaResponse extends IntercambioPersonaPayload {
  id: number;
}

const headersAutenticados = (): HeadersInit => {
  const token = cargarSesion()?.token || localStorage.getItem('token') || localStorage.getItem('jwt');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const obtenerIntercambiosPorPersonaApi = async (
  personaId: number,
): Promise<IntercambioPersonaResponse[]> => {
  const res = await fetch(`${API_URL}/mangas/formularios/intercambios/persona/${personaId}`, {
    method: 'GET',
    headers: headersAutenticados(),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || 'No se pudieron cargar los intercambios.');
  }

  return res.json();
};

export const registrarIntercambioApi = async (
  payload: IntercambioPersonaPayload,
): Promise<IntercambioPersonaResponse> => {
  const res = await fetch(`${API_URL}/mangas/formularios/intercambios`, {
    method: 'POST',
    headers: headersAutenticados(),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || 'No se pudo registrar el intercambio.');
  }

  return res.json();
};

export const enviarContactoApi = async (
  payload: FormularioContactoPayload,
): Promise<FormularioContactoResponse> => {
  const res = await fetch(`${API_URL}/mangas/formularios/contacto`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: payload.nombre,
      correo: payload.correo,
      telefono: payload.telefono,
      asunto: payload.asunto,
      mensaje: payload.mensaje,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || 'No se pudo enviar el formulario de contacto.');
  }

  return res.json();
};

export const obtenerFormulariosApi = async (
  estado?: EstadoFormulario,
): Promise<FormularioContactoResponse[]> => {
  const query = estado ? `?estado=${encodeURIComponent(estado)}` : '';
  const res = await fetch(`${API_URL}/mangas/formularios${query}`, {
    method: 'GET',
    headers: headersAutenticados(),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || 'No se pudieron cargar los mensajes de contacto.');
  }

  const data = await res.json();
  return Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
};

export const obtenerMisFormulariosApi = async (
  correo: string,
): Promise<FormularioContactoResponse[]> => {
  const res = await fetch(
    `${API_URL}/mangas/formularios/mis-mensajes?correo=${encodeURIComponent(correo)}`,
    {
      method: 'GET',
      headers: headersAutenticados(),
    },
  );

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || 'No se pudieron cargar tus mensajes.');
  }

  const data = await res.json();
  return Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
};

export const actualizarEstadoFormularioApi = async (
  id: number,
  estado: EstadoFormulario,
  respuestaAdmin?: string,
): Promise<FormularioContactoResponse> => {
  const res = await fetch(`${API_URL}/mangas/formularios/${id}/estado`, {
    method: 'PATCH',
    headers: headersAutenticados(),
    body: JSON.stringify({ estado, respuestaAdmin }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || 'No se pudo actualizar el estado del mensaje.');
  }

  return res.json();
};

export const eliminarFormularioApi = async (id: number): Promise<void> => {
  const res = await fetch(`${API_URL}/mangas/formularios/${id}`, {
    method: 'DELETE',
    headers: headersAutenticados(),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || 'No se pudo eliminar el mensaje.');
  }
};