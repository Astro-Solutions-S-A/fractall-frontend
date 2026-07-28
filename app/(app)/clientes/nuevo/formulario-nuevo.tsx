'use client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { FormularioCliente } from '@/components/dominio/formulario-cliente';
import type { ClienteFormValues, ActionResult } from '@/components/dominio/formulario-cliente';
import { accionCrearCliente } from './actions';

export function FormularioNuevo() {
  const router = useRouter();

  async function handleSubmit(values: ClienteFormValues): Promise<ActionResult> {
    const resultado = await accionCrearCliente(values);

    if (!resultado) return undefined;

    if ('ok' in resultado && resultado.ok) {
      toast.success('Cliente creado');
      router.push(`/clientes/${resultado.id}`);
      return undefined;
    }

    if ('error' in resultado) {
      return resultado as ActionResult;
    }
  }

  return <FormularioCliente modo="crear" onSubmit={handleSubmit} />;
}
