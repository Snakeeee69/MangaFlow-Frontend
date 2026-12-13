import { PRECIO_MANGA_DIGITAL, type MangaCatalogo } from '../data/catalogo';
import { obtenerTokenGuardado } from './apiClient';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8090';
const BASE_CATALOGO = `${API_URL}/mangas/catalogo`;

interface MangaBackend {
  id: number;
  titulo: string;
  autor: string;
  editorial: string;
  genero: string;
  demografia: string;
  sinopsis?: string;
  numeroTomo: number;
  precioFisico: number;
  precioDigital: number;
  formato: 'FISICO' | 'DIGITAL' | 'FISICO_Y_DIGITAL';
  activo: boolean;
  imagen?: string;
  stock?: number;
  proximamenteFisico?: boolean;
}

export interface ComentarioNoticiaBackend {
  id: number;
  autor: string;
  texto: string;
  fecha: string;
}

export interface NoticiaAnime {
  id: number;
  titulo: string;
  resumen: string;
  contenido: string;
  categoria: string;
  imagen: string;
  fechaPublicacion: string;
  autor: string;
  comentarios?: ComentarioNoticiaBackend[];
}

export interface ComentarioPeticion {
  id: number;
  autor: string;
  contenido: string;
  fecha: string;
}

export interface PeticionComunidad {
  id: number;
  titulo: string;
  descripcion: string;
  autor: string;
  imagen?: string;
  votosSi: number;
  votosNo: number;
  miVoto?: 'SI' | 'NO' | null;
  fecha: string;
  comentarios: ComentarioPeticion[];
}

const headersCatalogo = (conJson = false): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (conJson) headers['Content-Type'] = 'application/json';
  const token = obtenerTokenGuardado();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

const mapDesdeBackend = (item: MangaBackend): MangaCatalogo => {
  const esDigitalOnly = item.formato === 'DIGITAL';
  return {
    id: item.id,
    titulo: item.titulo,
    precio: esDigitalOnly ? (item.precioDigital || PRECIO_MANGA_DIGITAL) : item.precioFisico,
    precioDigital: item.precioDigital || PRECIO_MANGA_DIGITAL,
    demografia: item.demografia,
    generos: item.genero ? item.genero.split(',').map(g => g.trim()).filter(Boolean) : ['Acción'],
    esDigitalOnly,
    proximamenteFisico: Boolean(item.proximamenteFisico),
    imagen: item.imagen || '/images/logo/logoMangaFlow.png',
    autor: item.autor,
    sinopsis: item.sinopsis,
    tomosDisponibles: item.numeroTomo || 1,
    activo: item.activo,
    stock: item.stock ?? 0,
  };
};

const mapHaciaBackend = (manga: Omit<MangaCatalogo, 'id'> & { editorial?: string }) => ({
  titulo: manga.titulo,
  autor: manga.autor?.trim() || 'Autor por confirmar',
  editorial: manga.editorial?.trim() || 'MangaFlow Editorial',
  genero: manga.generos.join(', ') || 'Acción',
  demografia: manga.demografia,
  sinopsis: manga.sinopsis || '',
  numeroTomo: manga.tomosDisponibles ?? 1,
  precioFisico: manga.esDigitalOnly ? 8990 : Math.max(1, manga.precio),
  precioDigital: manga.precioDigital ?? PRECIO_MANGA_DIGITAL,
  formato: manga.esDigitalOnly ? 'DIGITAL' : 'FISICO_Y_DIGITAL',
  imagen: manga.imagen || '/images/logo/logoMangaFlow.png',
  stock: manga.stock ?? 0,
  proximamenteFisico: Boolean(manga.proximamenteFisico),
});

const extraerError = async (respuesta: Response, respaldo: string): Promise<string> => {
  try {
    const data = await respuesta.json();
    if (Array.isArray(data.details) && data.details.length > 0) return data.details.join(' · ');
    if (typeof data.message === 'string' && data.message) return data.message;
    if (typeof data.error === 'string' && data.error) return data.error;
  } catch {}
  return respaldo;
};

export const obtenerCatalogoApi = async (): Promise<MangaCatalogo[]> => {
  const respuesta = await fetch(BASE_CATALOGO);
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'No se pudo cargar el catálogo'));
  const datos: MangaBackend[] = await respuesta.json();
  return datos.map(mapDesdeBackend);
};

export const crearMangaApi = async (manga: Omit<MangaCatalogo, 'id'>): Promise<MangaCatalogo> => {
  const respuesta = await fetch(BASE_CATALOGO, {
    method: 'POST',
    headers: headersCatalogo(true),
    body: JSON.stringify(mapHaciaBackend(manga)),
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'Error al crear el manga'));
  return mapDesdeBackend(await respuesta.json());
};

export const actualizarMangaApi = async (manga: MangaCatalogo): Promise<MangaCatalogo> => {
  const respuesta = await fetch(`${BASE_CATALOGO}/${manga.id}`, {
    method: 'PUT',
    headers: headersCatalogo(true),
    body: JSON.stringify(mapHaciaBackend(manga)),
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'Error al actualizar el manga'));
  return mapDesdeBackend(await respuesta.json());
};

export const cambiarEstadoMangaApi = async (id: number, activar: boolean): Promise<MangaCatalogo> => {
  const accion = activar ? 'activar' : 'desactivar';
  const respuesta = await fetch(`${BASE_CATALOGO}/${id}/${accion}`, {
    method: 'PUT',
    headers: headersCatalogo(false),
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'Error al cambiar estado del manga'));
  return mapDesdeBackend(await respuesta.json());
};

export const eliminarMangaApi = async (id: number): Promise<void> => {
  const respuesta = await fetch(`${BASE_CATALOGO}/${id}`, {
    method: 'DELETE',
    headers: headersCatalogo(false),
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'Error al eliminar el manga'));
};

export const subirPortadaMangaApi = async (mangaId: number, archivo: File): Promise<MangaCatalogo> => {
  const formData = new FormData();
  formData.append('archivo', archivo);

  const token = obtenerTokenGuardado();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`${BASE_CATALOGO}/${mangaId}/imagen`, {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'Error al subir la imagen del manga'));
  return mapDesdeBackend(await respuesta.json());
};

export const obtenerNoticiasApi = async (): Promise<NoticiaAnime[]> => {
  const respuesta = await fetch(`${API_URL}/mangas/noticias`);
  if (!respuesta.ok) throw new Error('No se pudieron cargar las noticias');
  return respuesta.json() as Promise<NoticiaAnime[]>;
};

export const crearNoticiaApi = async (formData: FormData): Promise<NoticiaAnime> => {
  const token = obtenerTokenGuardado();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`${API_URL}/mangas/noticias`, {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'No se pudo publicar la noticia'));
  return respuesta.json() as Promise<NoticiaAnime>;
};

export const comentarNoticiaApi = async (
  noticiaId: number,
  autor: string,
  texto: string,
): Promise<NoticiaAnime> => {
  const respuesta = await fetch(`${API_URL}/mangas/noticias/${noticiaId}/comentarios`, {
    method: 'POST',
    headers: headersCatalogo(true),
    body: JSON.stringify({ autor, texto }),
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'No se pudo publicar el comentario'));
  return respuesta.json() as Promise<NoticiaAnime>;
};

export const obtenerPeticionesApi = async (personaId?: number): Promise<PeticionComunidad[]> => {
  const query = personaId ? `?personaId=${personaId}` : '';
  const respuesta = await fetch(`${API_URL}/mangas/comunidad/peticiones${query}`);
  if (!respuesta.ok) throw new Error('No se pudieron cargar las peticiones');
  return respuesta.json() as Promise<PeticionComunidad[]>;
};

export const crearPeticionApi = async (formData: FormData): Promise<PeticionComunidad> => {
  const token = obtenerTokenGuardado();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`${API_URL}/mangas/comunidad/peticiones`, {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'No se pudo crear la petición'));
  return respuesta.json() as Promise<PeticionComunidad>;
};

export const votarPeticionApi = async (
  peticionId: number,
  personaId: number,
  voto: 'SI' | 'NO',
): Promise<PeticionComunidad> => {
  const respuesta = await fetch(`${API_URL}/mangas/comunidad/peticiones/${peticionId}/votar`, {
    method: 'POST',
    headers: headersCatalogo(true),
    body: JSON.stringify({ personaId, voto }),
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'No se pudo registrar el voto'));
  return respuesta.json() as Promise<PeticionComunidad>;
};

export const comentarPeticionApi = async (
  peticionId: number,
  autor: string,
  contenido: string,
): Promise<PeticionComunidad> => {
  const respuesta = await fetch(`${API_URL}/mangas/comunidad/peticiones/${peticionId}/comentarios`, {
    method: 'POST',
    headers: headersCatalogo(true),
    body: JSON.stringify({ autor, contenido }),
  });
  if (!respuesta.ok) throw new Error(await extraerError(respuesta, 'No se pudo publicar el comentario'));
  return respuesta.json() as Promise<PeticionComunidad>;
};

export const consultarPkoApi = async (pregunta: string): Promise<string> => {
  const respuesta = await fetch(`${API_URL}/mangas/pko/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pregunta }),
  });
  if (!respuesta.ok) throw new Error('P-KO no está disponible en este momento');
  const data = await respuesta.json() as { respuesta: string };
  return data.respuesta;
};