'use server';
import { crearProducto } from '@/lib/api/productos';
import type { ProductoFormValues, ActionResult } from '@/components/dominio/formulario-producto';
import type { ProductoInput } from '@/lib/api/productos';

export type ResultadoCrear =
  | { ok: true; id: string }
  | ActionResult;

export async function accionCrearProducto(
  values: ProductoFormValues
): Promise<ResultadoCrear> {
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

  const resultado = await crearProducto(input);

  if (!resultado.ok) {
    return { error: resultado.error };
  }

  return { ok: true, id: resultado.data.id };
}
