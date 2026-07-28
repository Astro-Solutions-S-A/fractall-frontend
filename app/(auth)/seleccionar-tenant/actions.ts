'use server';
import { redirect } from 'next/navigation';
import { obtenerBackendUrl } from '@/lib/env';
import {
  obtenerTokenSeleccionTenant,
  establecerSesionCompleta,
  establecerTokenMfaPendiente,
  limpiarTokensTemporales,
} from '@/lib/sesion';
import type { ErrorFormulario } from '@/app/(auth)/login/actions';

export async function accionSeleccionarTenant(
  _estado: ErrorFormulario | null,
  formData: FormData
): Promise<ErrorFormulario | null> {
  const empresaId = formData.get('empresaId') as string;
  const token = await obtenerTokenSeleccionTenant();

  if (!token) {
    return { mensaje: 'Sesión de selección expirada. Inicia sesión de nuevo.' };
  }

  let res: Response;
  try {
    res = await fetch(`${obtenerBackendUrl()}/auth/seleccionar-tenant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ empresaId }),
    });
  } catch {
    return { mensaje: 'No se pudo conectar con el servidor.' };
  }

  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({ mensaje: 'Error al seleccionar empresa.' }));
    return { mensaje: cuerpo.mensaje ?? 'Error al seleccionar empresa.' };
  }

  const datos = await res.json();
  await limpiarTokensTemporales();

  if ('tokenMfaPendiente' in datos) {
    await establecerTokenMfaPendiente(datos.tokenMfaPendiente);
    redirect('/mfa/verificar');
  }

  await establecerSesionCompleta(datos.accessToken, datos.refreshToken, datos.empresaId);
  redirect('/dashboard');
}
