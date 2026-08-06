'use server';

import { obtenerBackendUrl } from '@/lib/env';
import { restablecerPasswordSchema } from '@/lib/validation/auth.schema';

export interface EstadoRestablecer {
  exito?: boolean;
  mensaje?: string;
  campo?: string;
}

export async function accionRestablecerPassword(
  _estado: EstadoRestablecer | null,
  formData: FormData
): Promise<EstadoRestablecer> {
  const raw = {
    token: formData.get('token') as string,
    nuevaPassword: formData.get('nuevaPassword') as string,
  };

  const confirmarPassword = formData.get('confirmarPassword') as string;
  if (raw.nuevaPassword !== confirmarPassword) {
    return { campo: 'confirmarPassword', mensaje: 'Las contraseñas no coinciden' };
  }

  const parsed = restablecerPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { campo: String(issue.path[0] ?? ''), mensaje: issue.message };
  }

  let res: Response;
  try {
    res = await fetch(`${obtenerBackendUrl()}/auth/restablecer-password`, {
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
    return { mensaje: cuerpo?.mensaje ?? 'El enlace no es válido o ya expiró.' };
  }

  return { exito: true, mensaje: cuerpo?.mensaje ?? 'Contraseña actualizada correctamente.' };
}
