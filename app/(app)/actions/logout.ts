'use server';
import { redirect } from 'next/navigation';
import { obtenerBackendUrl } from '@/lib/env';
import { obtenerTokenSesion, obtenerTokenRefresh, limpiarSesion } from '@/lib/sesion';

export async function accionLogout() {
  const accessToken = await obtenerTokenSesion();
  const refreshToken = await obtenerTokenRefresh();

  if (accessToken && refreshToken) {
    await fetch(`${obtenerBackendUrl()}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ refreshToken, todasLasSesiones: false }),
    }).catch(() => {});
  }

  await limpiarSesion();
  redirect('/login');
}
