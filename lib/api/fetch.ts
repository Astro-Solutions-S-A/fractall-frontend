import { redirect } from 'next/navigation';
import { obtenerBackendUrl } from '@/lib/env';
import {
  obtenerTokenSesion,
  obtenerTokenRefresh,
  obtenerEmpresaId,
  establecerSesionCompleta,
} from '@/lib/sesion';

export async function refrescarSesion(): Promise<string | null> {
  const [refreshToken, empresaId] = await Promise.all([
    obtenerTokenRefresh(),
    obtenerEmpresaId(),
  ]);

  if (!refreshToken || !empresaId) return null;

  const res = await fetch(`${obtenerBackendUrl()}/auth/refrescar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken, empresaId }),
    cache: 'no-store',
  });

  if (!res.ok) return null;

  const datos = await res.json();
  // /auth/refrescar no rota el refreshToken (viene null) — conservar el existente.
  // cookies().set() solo está permitido en Server Actions y Route Handlers; en Server
  // Components se ignora el error y el token se usa solo para esta petición.
  try {
    await establecerSesionCompleta(datos.accessToken, refreshToken, datos.empresaId ?? empresaId);
  } catch {
    // Server Component context — token válido para esta petición, no se persiste en cookie
  }
  return datos.accessToken;
}

export async function fetchAutenticado(
  ruta: string,
  opciones?: RequestInit
): Promise<Response> {
  let accessToken = await obtenerTokenSesion();

  if (!accessToken) {
    // Access token ausente (cookie expirada) — intentar refresh antes de redirigir.
    // El middleware ya garantizó que si llegamos aquí existe fractall_refresh.
    const tokenRefrescado = await refrescarSesion();
    if (!tokenRefrescado) redirect('/login');
    accessToken = tokenRefrescado;
  }

  const url = `${obtenerBackendUrl()}${ruta}`;

  const hacerPeticion = (token: string) =>
    fetch(url, {
      ...opciones,
      headers: {
        ...(opciones?.headers as Record<string, string>),
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

  let res = await hacerPeticion(accessToken);

  if (res.status === 401) {
    const nuevoToken = await refrescarSesion();
    if (!nuevoToken) redirect('/login');
    res = await hacerPeticion(nuevoToken);
    if (res.status === 401) redirect('/login');
  }

  return res;
}
