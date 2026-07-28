'use client';
import { toast } from 'sonner';
import { FormularioCliente } from '@/components/dominio/formulario-cliente';
import type { ClienteFormValues, ActionResult } from '@/components/dominio/formulario-cliente';
import type { ClienteResponse } from '@/lib/api/clientes';
import { accionActualizarCliente } from './actions';

interface FormularioEditarProps {
  cliente: ClienteResponse;
}

export function FormularioEditar({ cliente }: FormularioEditarProps) {
  const defaultValues: Partial<ClienteFormValues> = {
    nombre: cliente.nombre,
    tipoIdentificacion: cliente.tipoIdentificacion as ClienteFormValues['tipoIdentificacion'],
    numeroIdentificacion: cliente.numeroIdentificacion,
    codigoActividad: cliente.codigoActividad ?? '',
    codigoProvincia: cliente.codigoProvincia ?? '',
    canton: cliente.canton ?? '',
    distrito: cliente.distrito ?? '',
    otrasSenas: cliente.otrasSenas ?? '',
    telefono: cliente.telefono ?? '',
    email: cliente.email ?? '',
    requiereFacturaElectronica: cliente.requiereFacturaElectronica,
  };

  async function handleSubmit(values: ClienteFormValues): Promise<ActionResult> {
    const resultado = await accionActualizarCliente(cliente.id, values);
    if (!resultado) {
      toast.success('Cliente actualizado');
    }
    return resultado;
  }

  return (
    <FormularioCliente
      modo="editar"
      defaultValues={defaultValues}
      onSubmit={handleSubmit}
    />
  );
}
