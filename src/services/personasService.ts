import { apiFetch, obtenerTokenGuardado } from './apiClient';

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:8090';

export interface PersonaBackendResponse {
  id: number;
  nombre: string;
  correo: string;
  telefono?: string;
  direccion?: string;
  fotoPerfil?: string;
  rol: 'CLIENTE' | 'ADMINISTRADOR' | 'OPERADOR';
  activo: boolean;
}

export interface ActualizarPerfilPayload {
  nombre: string;
  telefono?: string;
  direccion?: string;
}

export const obtenerPersonaPorIdApi = (personaId: number): Promise<PersonaBackendResponse> =>
  apiFetch<PersonaBackendResponse>(`/mangas/personas/${personaId}`);

export const actualizarPerfilPersonaApi = (
  personaId: number,
  payload: ActualizarPerfilPayload,
): Promise<PersonaBackendResponse> =>
  apiFetch<PersonaBackendResponse>(`/mangas/personas/${personaId}/perfil`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const subirFotoPerfilApi = async (
  personaId: number,
  archivo: File,
): Promise<PersonaBackendResponse> => {
  const formData = new FormData();
  formData.append('archivo', archivo);

  const token = obtenerTokenGuardado();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`${API_BASE_URL}/mangas/personas/${personaId}/foto`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!respuesta.ok) {
    let mensajeError = `Error HTTP ${respuesta.status}`;
    try {
      const data = await respuesta.json() as { message?: string; error?: string };
      mensajeError = data.message || data.error || mensajeError;
    } catch {}
    throw new Error(mensajeError);
  }

  return respuesta.json() as Promise<PersonaBackendResponse>;
};