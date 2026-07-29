'use server';

import { redirect } from 'next/navigation';
import { confirmarEnrolamiento } from '@/lib/api/mfa';
import { mfaCodigoSchema } from '@/lib/validation/auth.schema';
import {
  obtenerTokenMfaPendiente,
  establecerSesionCompleta,
  limpiarTokensTemporales,
} from '@/lib/sesion';
import { redirectPostLogin } from '@/lib/auth/post-login';
import type { ErrorFormulario } from '@/app/(auth)/login/actions';

export async function accionConfirmarEnrolamiento(
  _estado: ErrorFormulario | null,
  formData: FormData
): Promise<ErrorFormulario | null> {
  const codigo = formData.get('codigo') as string;
  const token = await obtenerTokenMfaPendiente();

  if (!token) redirect('/login');

  const parsed = mfaCodigoSchema.safeParse({ codigo });
  if (!parsed.success) {
    return { campo: 'codigo', mensaje: 'El código debe tener exactamente 6 dígitos' };
  }

  const result = await confirmarEnrolamiento(token, codigo);
  if (!result.ok) {
    return { campo: 'codigo', mensaje: result.error.mensaje };
  }

  await limpiarTokensTemporales();
  await establecerSesionCompleta(
    result.data.accessToken,
    result.data.refreshToken ?? null,
    result.data.empresaId
  );
  redirectPostLogin();
}

export async function accionCancelarEnrolamiento(): Promise<void> {
  await limpiarTokensTemporales();
  redirect('/login');
}
