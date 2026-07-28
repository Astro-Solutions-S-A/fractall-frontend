'use client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { FormularioProducto } from '@/components/dominio/formulario-producto';
import type { ProductoFormValues, ActionResult } from '@/components/dominio/formulario-producto';
import type { UnidadMedida } from '@/lib/api/productos';
import { accionCrearProducto } from './actions';

interface FormularioNuevoProps {
  unidadesMedida: UnidadMedida[];
}

export function FormularioNuevo({ unidadesMedida }: FormularioNuevoProps) {
  const router = useRouter();

  async function handleSubmit(values: ProductoFormValues): Promise<ActionResult> {
    const resultado = await accionCrearProducto(values);

    if (!resultado) return undefined;

    if ('ok' in resultado && resultado.ok) {
      toast.success('Producto creado');
      router.push(`/productos/${resultado.id}`);
      return undefined;
    }

    if ('error' in resultado) {
      return resultado as ActionResult;
    }
  }

  return (
    <FormularioProducto
      modo="crear"
      onSubmit={handleSubmit}
      unidadesMedida={unidadesMedida}
    />
  );
}
