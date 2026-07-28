'use server';
import { revalidatePath } from 'next/cache';
import { actualizarProducto, alternarActivo } from '@/lib/api/productos';
import type { ProductoFormValues, ActionResult } from '@/components/dominio/formulario-producto';
import type { ProductoInput } from '@/lib/api/productos';

export async function accionActualizarProducto(
  id: string,
  values: ProductoFormValues
): Promise<ActionResult> {
  // Strip descripcionCabys — visual-only field, must not reach backend
  const { descripcionCabys: _desc, ...rest } = values;
  void _desc;

  const input: ProductoInput = {
    codigo: rest.codigo,
    descripcion: rest.descripcion,
    codigoCabys: rest.codigoCabys,
    codigoUnidadFe: rest.codigoUnidadFe ?? '',
    precioVenta: rest.precioVenta,
    activo: rest.activo,
  };

  const resultado = await actualizarProducto(id, input);

  if (!resultado.ok) {
    return { error: resultado.error };
  }

  revalidatePath(`/productos/${id}`);
}

export async function accionAlternarActivo(
  id: string,
  activoActual: boolean
): Promise<{ ok: boolean; error?: string }> {
  const resultado = await alternarActivo(id, !activoActual);

  if (!resultado.ok) {
    return { ok: false, error: resultado.error.mensaje };
  }

  revalidatePath(`/productos/${id}`);
  return { ok: true };
}
