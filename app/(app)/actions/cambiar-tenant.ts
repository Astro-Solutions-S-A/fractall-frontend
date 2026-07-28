'use server';
import { revalidatePath } from 'next/cache';
import { obtenerBackendUrl } from '@/lib/env';
import { obtenerTokenSesion, obtenerTokenRefresh, establecerSesionCompleta } from '@/lib/sesion';

export interface ErrorAccion {
  mensaje: string;
}

export async function accionCambiarTenant(empresaId: string): Promise<ErrorAccion | null> {
  const accessToken = await obtenerTokenSesion();
  if (!accessToken) return { mensaje: 'No hay sesión activa.' };

  const res = await fetch(`${obtenerBackendUrl()}/auth/cambiar-tenant`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ empresaId }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ mensaje: 'Error al cambiar empresa.' }));
    return { mensaje: err.mensaje ?? 'Error al cambiar empresa.' };
  }

  const datos = await res.json();
  const refreshTokenActual = await obtenerTokenRefresh();
  await establecerSesionCompleta(datos.accessToken, refreshTokenActual ?? datos.refreshToken ?? '', datos.empresaId);
  revalidatePath('/', 'layout');
  return null;
}
