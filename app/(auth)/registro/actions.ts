'use server';

import { obtenerBackendUrl } from '@/lib/env';
import { registroSchema } from '@/lib/validation/auth.schema';

export interface EstadoRegistro {
  exito?: boolean;
  mensaje?: string;
  campo?: string;
}

export async function accionRegistro(
  _estado: EstadoRegistro | null,
  formData: FormData
): Promise<EstadoRegistro> {
  const raw = {
    nombre: formData.get('nombre') as string,
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    razonSocial: formData.get('razonSocial') as string,
    activarMfa: formData.get('activarMfa') === 'on',
  };

  const confirmarPassword = formData.get('confirmarPassword') as string;
  if (raw.password !== confirmarPassword) {
    return { campo: 'confirmarPassword', mensaje: 'Las contraseñas no coinciden' };
  }

  const parsed = registroSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { campo: String(issue.path[0] ?? ''), mensaje: issue.message };
  }

  let res: Response;
  try {
    res = await fetch(`${obtenerBackendUrl()}/auth/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
      cache: 'no-store',
    });
  } catch {
    return { mensaje: 'No se pudo conectar con el servidor. Intente de nuevo.' };
  }

  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({ mensaje: 'Error al crear la cuenta.' }));
    return { mensaje: cuerpo.mensaje ?? 'Error al crear la cuenta.' };
  }

  return { exito: true };
}
