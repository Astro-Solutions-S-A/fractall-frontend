'use client';
import { toast } from 'sonner';
import { FormularioProducto } from '@/components/dominio/formulario-producto';
import type { ProductoFormValues, ActionResult } from '@/components/dominio/formulario-producto';
import type { UnidadMedida } from '@/lib/api/productos';
import { accionActualizarProducto } from './actions';

interface FormularioEditarProps {
  productoId: string;
  defaultValues: Partial<ProductoFormValues>;
  cabysValidadoEn?: string;
  unidadesMedida: UnidadMedida[];
}

export function FormularioEditar({
  productoId,
  defaultValues,
  cabysValidadoEn,
  unidadesMedida,
}: FormularioEditarProps) {
  async function handleSubmit(values: ProductoFormValues): Promise<ActionResult> {
    const resultado = await accionActualizarProducto(productoId, values);
    if (!resultado) {
      toast.success('Producto actualizado');
    }
    return resultado;
  }

  return (
    <FormularioProducto
      modo="editar"
      defaultValues={defaultValues}
      onSubmit={handleSubmit}
      cabysValidadoEn={cabysValidadoEn}
      unidadesMedida={unidadesMedida}
    />
  );
}
