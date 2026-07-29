'use server';
import { redirect } from 'next/navigation';
import { obtenerBackendUrl } from '@/lib/env';
import {
  establecerSesionCompleta,
  establecerTokenSeleccionTenant,
  establecerTokenMfaPendiente,
} from '@/lib/sesion';

export interface ErrorFormulario {
  campo?: string;
  mensaje: string;
}

export async function accionLogin(
  _estado: ErrorFormulario | null,
  formData: FormData
): Promise<ErrorFormulario | null> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  let res: Response;
  try {
    res = await fetch(`${obtenerBackendUrl()}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return { mensaje: 'No se pudo conectar con el servidor. Intente de nuevo.' };
  }

  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({ mensaje: 'Error al iniciar sesión.' }));
    const mensaje: string = cuerpo.mensaje ?? 'Error al iniciar sesión.';
    return { mensaje };
  }

  const datos = await res.json();

  // Caso 1: selección de tenant (2+ empresas)
  if ('tokenSeleccionTenant' in datos) {
    await establecerTokenSeleccionTenant(datos.tokenSeleccionTenant);
    redirect('/seleccionar-tenant');
  }

  // Caso 2: MFA pendiente
  if ('tokenMfaPendiente' in datos) {
    await establecerTokenMfaPendiente(datos.tokenMfaPendiente);
    redirect(datos.requiereEnrolamiento ? '/mfa/enrolar' : '/mfa/verificar');
  }

  // Caso 3: login directo (accessToken + refreshToken)
  await establecerSesionCompleta(datos.accessToken, datos.refreshToken, datos.empresaId);
  redirect('/dashboard');
}
