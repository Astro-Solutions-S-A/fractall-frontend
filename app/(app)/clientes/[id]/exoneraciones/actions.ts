'use server';
import { revalidatePath } from 'next/cache';
import { crearExoneracion, desactivarExoneracion } from '@/lib/api/clientes';
import type { ExoneracionFormValues } from './formulario-exoneracion';
import type { ClienteExoneracionResponse, ErrorCliente } from '@/lib/api/clientes';

function nullIfEmpty(val?: string): string | null {
  if (!val || val.trim() === '') return null;
  return val.trim();
}

export type ResultadoExoneracion =
  | { ok: true; data: ClienteExoneracionResponse }
  | { error: ErrorCliente };

export async function accionCrearExoneracion(
  clienteId: string,
  values: ExoneracionFormValues
): Promise<ResultadoExoneracion> {
  const resultado = await crearExoneracion(clienteId, {
    tipoDocumento: values.tipoDocumento,
    numeroDocumento: values.numeroDocumento,
    nombreInstitucion: values.nombreInstitucion,
    numeroArticulo: nullIfEmpty(values.numeroArticulo),
    inciso: nullIfEmpty(values.inciso),
    nombreInstitucionOtros: nullIfEmpty(values.nombreInstitucionOtros),
    fechaEmision: values.fechaEmision,
    fechaVencimiento: nullIfEmpty(values.fechaVencimiento),
    porcentajeExoneracion: values.porcentajeExoneracion,
  });

  if (!resultado.ok) {
    return { error: resultado.error };
  }

  revalidatePath(`/clientes/[id]/exoneraciones`, 'page');
  return { ok: true, data: resultado.data };
}

export async function accionDesactivarExoneracion(
  id: string,
  clienteId: string
): Promise<{ ok: boolean; error?: string }> {
  const resultado = await desactivarExoneracion(id);

  if (!resultado.ok) {
    return { ok: false, error: resultado.error.mensaje };
  }

  revalidatePath(`/clientes/${clienteId}/exoneraciones`);
  return { ok: true };
}
