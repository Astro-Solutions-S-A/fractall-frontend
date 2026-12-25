import { cache } from 'react';
import { forbidden } from 'next/navigation';
import { fetchAutenticado } from '@/lib/api/fetch';
import type { PerfilUsuario } from '@/lib/api/perfil';

// Helper común del 403 (ADR-067). El backend responde 403 con
// {"mensaje":"No tiene permiso para realizar esta acción."} a los roles sin el
// permiso del catálogo. La UI solo oculta por cortesía; el backend es la autoridad.

import { NextResponse } from 'next/server';
import { MENSAJE_SIN_PERMISO, esSinPermiso } from '@/lib/api/sin-permiso';

export { MENSAJE_SIN_PERMISO, esSinPermiso };

/**
 * Para Route Handlers del BFF: reenvía un error del backend conservando el status.
 * En 403 incluye {mensaje} (el del backend o el de "sin permiso") para que el cliente lo muestre.
 */
export async function respuestaErrorBff(res: Response): Promise<NextResponse> {
  if (!esSinPermiso(res)) return new NextResponse(null, { status: res.status });
  const body = await res.json().catch(() => null);
  const mensaje =
    body && typeof body.mensaje === 'string' ? body.mensaje : MENSAJE_SIN_PERMISO;
  return NextResponse.json({ mensaje }, { status: 403 });
}

/**
 * Para loaders de páginas (Server Components): si el backend respondió 403,
 * interrumpe el render con forbidden() y Next muestra app/(app)/forbidden.tsx
 * con el estado "sin permiso" (HTTP 403). No usar en Route Handlers ni Server Actions.
 */
export function forbiddenSiSinPermiso(res: { status: number }): void {
  if (esSinPermiso(res)) forbidden();
}

/** Mensaje para resultados de mutación: el del backend, o el de "sin permiso" si es 403 sin cuerpo. */
export function mensajeDeError(status: number, mensajeBackend?: string | null): string {
  if (mensajeBackend) return mensajeBackend;
  return status === 403 ? MENSAJE_SIN_PERMISO : 'Error inesperado.';
}

const leerPerfil = cache(async (): Promise<PerfilUsuario | null> => {
  const res = await fetchAutenticado('/auth/perfil');
  if (!res.ok) return null;
  return res.json();
});

/**
 * Para páginas de creación/edición alcanzadas por URL directa: exige el permiso
 * en el servidor y muestra el estado "sin permiso" si el perfil no lo incluye.
 */
export async function exigirPermiso(codigo: string): Promise<void> {
  const perfil = await leerPerfil();
  if (!perfil || !perfil.permisos.includes(codigo)) forbidden();
}
