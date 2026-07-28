'use server';
import { redirect } from 'next/navigation';
import { obtenerBackendUrl } from '@/lib/env';
import {
  obtenerTokenMfaPendiente,
  establecerSesionCompleta,
  limpiarTokensTemporales,
} from '@/lib/sesion';
import type { ErrorFormulario } from '@/app/(auth)/login/actions';

export async function accionVerificarMfa(
  _estado: ErrorFormulario | null,
  formData: FormData
): Promise<ErrorFormulario | null> {
  const codigo = formData.get('codigo') as string;
  const token = await obtenerTokenMfaPendiente();

  if (!token) {
    return { mensaje: 'La sesión de verificación MFA expiró. Inicia sesión de nuevo.' };
  }

  if (!/^\d{6}$/.test(codigo)) {
    return { campo: 'codigo', mensaje: 'El código debe ser de 6 dígitos.' };
  }

  let res: Response;
  try {
    res = await fetch(`${obtenerBackendUrl()}/auth/mfa/verificar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ codigo }),
    });
  } catch {
    return { mensaje: 'No se pudo conectar con el servidor.' };
  }

  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({ mensaje: 'Código incorrecto.' }));
    return { campo: 'codigo', mensaje: cuerpo.mensaje ?? 'Código incorrecto.' };
  }

  const datos = await res.json();
  await limpiarTokensTemporales();
  await establecerSesionCompleta(datos.accessToken, datos.refreshToken, datos.empresaId);
  redirect('/dashboard');
}
