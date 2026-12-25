import { fetchAutenticado } from '@/lib/api/fetch';
import { forbiddenSiSinPermiso, mensajeDeError } from '@/lib/api/permiso';

// ---------------------------------------------------------------------------
// Response types (mirror backend field names verbatim)
// ---------------------------------------------------------------------------

export interface ProductoResponse {
  id: string;
  codigo: string;
  descripcion: string;
  codigoCabys: string;
  descripcionCabys: string;
  cabysValidadoEn: string; // LocalDateTime sin zona = instante UTC (formatearInstanteSinZona)
  codigoUnidadFe: string;
  precioVenta: number;
  gravado: boolean;
  porcentajeImpuesto: number;
  activo: boolean;
}

export interface PaginaProductos {
  items: ProductoResponse[];
  nextCursor: string | null;
}

// CabysDTO — array key is `cabys`, error field is `mensajeError`
export interface CabysResultado {
  codigo: string;
  codigoFormateado: string;
  descripcion: string;
  impuesto: number;
}

export interface CabysRespuesta {
  total: number;
  cantidad: number;
  cabys: CabysResultado[];
  exitosa: boolean;
  mensajeError: string | null;
}

// ---------------------------------------------------------------------------
// Input types (gravado / porcentajeImpuesto are response-only — omitted here)
// ---------------------------------------------------------------------------

export interface ProductoInput {
  codigo: string;
  descripcion: string;
  codigoCabys: string;
  codigoUnidadFe: string;
  precioVenta: number;
  activo: boolean;
}

export interface UnidadMedida {
  codigo: string;
  descripcion: string;
}

// ---------------------------------------------------------------------------
// Filter params
// ---------------------------------------------------------------------------

export interface FiltrosProducto {
  activo?: boolean;
  cursor?: string;
  limit?: number;
}

// ---------------------------------------------------------------------------
// Mutation result shape
// ---------------------------------------------------------------------------

export interface ErrorProducto {
  campo?: string;
  mensaje: string;
}

export type ResultadoMutacion<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: ErrorProducto };

// ---------------------------------------------------------------------------
// Fetchers
// ---------------------------------------------------------------------------

export async function listarProductos(
  filtros: FiltrosProducto
): Promise<PaginaProductos> {
  const params = new URLSearchParams();
  if (filtros.cursor) params.set('cursor', filtros.cursor);
  if (filtros.activo !== undefined) params.set('activo', String(filtros.activo));
  if (filtros.limit) params.set('limit', String(filtros.limit));

  const query = params.toString();
  const res = await fetchAutenticado(
    `/catalogo/productos${query ? `?${query}` : ''}`
  );

  forbiddenSiSinPermiso(res);
  if (!res.ok) {
    return { items: [], nextCursor: null };
  }

  return res.json();
}

export async function obtenerProducto(
  id: string
): Promise<ProductoResponse | null> {
  const res = await fetchAutenticado(`/catalogo/productos/${id}`);
  forbiddenSiSinPermiso(res);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Error al obtener producto: ${res.status}`);
  return res.json();
}

export async function crearProducto(
  input: ProductoInput
): Promise<ResultadoMutacion<{ id: string }>> {
  const res = await fetchAutenticado('/catalogo/productos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (res.ok) {
    const data = (await res.json()) as { id: string };
    return { ok: true, data };
  }

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}

export async function actualizarProducto(
  id: string,
  input: ProductoInput
): Promise<ResultadoMutacion> {
  const res = await fetchAutenticado(`/catalogo/productos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (res.ok) return { ok: true, data: undefined };

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}

export async function listarUnidadesMedida(): Promise<UnidadMedida[]> {
  const res = await fetchAutenticado('/catalogo/unidades-medida');
  if (!res.ok) return [];
  return res.json();
}

export async function alternarActivo(
  id: string,
  activo: boolean
): Promise<ResultadoMutacion> {
  const res = await fetchAutenticado(`/catalogo/productos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activo }),
  });

  if (res.ok) return { ok: true, data: undefined };

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}
