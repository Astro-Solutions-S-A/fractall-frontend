'use server';
import { revalidatePath } from 'next/cache';
import { actualizarCliente } from '@/lib/api/clientes';
import type { ClienteFormValues, ActionResult } from '@/components/dominio/formulario-cliente';
import type { ClienteInput } from '@/lib/api/clientes';

function nullIfEmpty(val?: string): string | null {
  if (!val || val.trim() === '') return null;
  return val.trim();
}

export async function accionActualizarCliente(
  id: string,
  values: ClienteFormValues
): Promise<ActionResult> {
  const input: ClienteInput = {
    nombre: values.nombre,
    tipoIdentificacion: values.tipoIdentificacion,
    numeroIdentificacion: values.numeroIdentificacion,
    codigoActividad: nullIfEmpty(values.codigoActividad),
    codigoProvincia: nullIfEmpty(values.codigoProvincia),
    canton: nullIfEmpty(values.canton),
    distrito: nullIfEmpty(values.distrito),
    otrasSenas: nullIfEmpty(values.otrasSenas),
    telefono: nullIfEmpty(values.telefono),
    email: nullIfEmpty(values.email),
    requiereFacturaElectronica: values.requiereFacturaElectronica,
  };

  const resultado = await actualizarCliente(id, input);

  if (!resultado.ok) {
    return { error: resultado.error };
  }

  revalidatePath(`/clientes/[id]`, 'page');
}
