'use server';

import { obtenerBackendUrl } from '@/lib/env';
import { recuperarPasswordSchema } from '@/lib/validation/auth.schema';

export interface EstadoRecuperar {
  exito?: boolean;
  mensaje?: string;
  campo?: string;
}

export async function accionRecuperarPassword(
  _estado: EstadoRecuperar | null,
  formData: FormData
): Promise<EstadoRecuperar> {
  const raw = { email: formData.get('email') as string };

  const parsed = recuperarPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { campo: String(issue.path[0] ?? ''), mensaje: issue.message };
  }

  let res: Response;
  try {
    res = await fetch(`${obtenerBackendUrl()}/auth/recuperar-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
      cache: 'no-store',
    });
  } catch {
    return { mensaje: 'No se pudo conectar con el servidor. Intente de nuevo.' };
  }

  const cuerpo = await res.json().catch(() => null);

  if (!res.ok) {
    return { mensaje: cuerpo?.mensaje ?? 'No se pudo procesar la solicitud.' };
  }

  return {
    exito: true,
    mensaje:
      cuerpo?.mensaje ??
      'Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña.',
  };
}
