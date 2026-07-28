'use server';
import { revalidatePath } from 'next/cache';
import { reenviarFactura } from '@/lib/api/facturas';

export async function accionReenviar(facturaId: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const resultado = await reenviarFactura(facturaId);

  if (!resultado.ok) {
    return { ok: false, error: resultado.error };
  }

  revalidatePath(`/facturas/${facturaId}`);
  return { ok: true };
}
