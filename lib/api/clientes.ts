import { fetchAutenticado } from '@/lib/api/fetch';
import { forbiddenSiSinPermiso, mensajeDeError } from '@/lib/api/permiso';

// ---------------------------------------------------------------------------
// Response types (mirror backend field names verbatim)
// ---------------------------------------------------------------------------

export interface ClienteResponse {
  id: string;
  nombre: string;
  tipoIdentificacion: string;
  numeroIdentificacion: string;
  codigoActividad?: string;
  codigoProvincia?: string;
  canton?: string;
  distrito?: string;
  otrasSenas?: string;
  telefono?: string;
  email?: string;
  requiereFacturaElectronica: boolean;
}

export interface PaginaClientes {
  items: ClienteResponse[];
  nextCursor: string | null;
}

export interface ClienteExoneracionResponse {
  id: string;
  clienteId: string;
  tipoDocumento: string;
  numeroDocumento?: string;
  nombreInstitucion?: string;
  numeroArticulo?: string;
  inciso?: string;
  nombreInstitucionOtros?: string;
  fechaEmision: string;       // ISO datetime string
  fechaVencimiento?: string;  // nullable
  porcentajeExoneracion: number;
  activo: boolean;
  vigente: boolean;
}

// ---------------------------------------------------------------------------
// Input types
// ---------------------------------------------------------------------------

export interface ClienteInput {
  nombre: string;
  tipoIdentificacion: string;
  numeroIdentificacion: string;
  codigoActividad?: string | null;
  codigoProvincia?: string | null;
  canton?: string | null;
  distrito?: string | null;
  otrasSenas?: string | null;
  telefono?: string | null;
  email?: string | null;
  requiereFacturaElectronica: boolean;
}

export interface CrearExoneracionInput {
  tipoDocumento: string;
  numeroDocumento: string;
  nombreInstitucion: string;
  numeroArticulo?: string | null;
  inciso?: string | null;
  nombreInstitucionOtros?: string | null;
  fechaEmision: string;       // ISO datetime string
  fechaVencimiento?: string | null;
  porcentajeExoneracion: number;
}

// ---------------------------------------------------------------------------
// Mutation result shape
// ---------------------------------------------------------------------------

export interface ErrorCliente {
  campo?: string;
  mensaje: string;
}

export type ResultadoMutacion<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: ErrorCliente };

// ---------------------------------------------------------------------------
// Fetchers
// ---------------------------------------------------------------------------

export async function listarClientes(
  q?: string,
  cursor?: string,
  limit?: number
): Promise<PaginaClientes> {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (cursor) params.set('cursor', cursor);
  if (limit) params.set('limit', String(limit));

  const query = params.toString();
  const res = await fetchAutenticado(
    `/catalogo/clientes${query ? `?${query}` : ''}`
  );

  forbiddenSiSinPermiso(res);
  if (!res.ok) {
    return { items: [], nextCursor: null };
  }

  return res.json();
}

export async function obtenerCliente(
  id: string
): Promise<ClienteResponse | null> {
  const res = await fetchAutenticado(`/catalogo/clientes/${id}`);
  forbiddenSiSinPermiso(res);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Error al obtener cliente: ${res.status}`);
  return res.json();
}

export async function crearCliente(
  input: ClienteInput
): Promise<ResultadoMutacion<{ id: string }>> {
  const res = await fetchAutenticado('/catalogo/clientes', {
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

export async function actualizarCliente(
  id: string,
  input: ClienteInput
): Promise<ResultadoMutacion> {
  const res = await fetchAutenticado(`/catalogo/clientes/${id}`, {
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

export async function listarExoneraciones(
  clienteId: string,
  soloVigentes = false,
  // true en la página de exoneraciones: un 403 muestra el estado "sin permiso".
  // false (nota de débito): un 403 degrada a lista vacía.
  exigirPermisoLectura = false
): Promise<ClienteExoneracionResponse[]> {
  const params = new URLSearchParams();
  if (soloVigentes) params.set('soloVigentes', 'true');

  const query = params.toString();
  const res = await fetchAutenticado(
    `/catalogo/clientes/${clienteId}/exoneraciones${query ? `?${query}` : ''}`
  );

  if (exigirPermisoLectura) forbiddenSiSinPermiso(res);
  if (!res.ok) return [];
  return res.json();
}

export async function crearExoneracion(
  clienteId: string,
  input: CrearExoneracionInput
): Promise<ResultadoMutacion<ClienteExoneracionResponse>> {
  const res = await fetchAutenticado(`/catalogo/clientes/${clienteId}/exoneraciones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (res.ok) {
    const data = (await res.json()) as ClienteExoneracionResponse;
    return { ok: true, data };
  }

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}

export async function desactivarExoneracion(
  id: string
): Promise<ResultadoMutacion> {
  const res = await fetchAutenticado(`/catalogo/exoneraciones/${id}/desactivar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (res.ok) return { ok: true, data: undefined };

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}
