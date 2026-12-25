'use server';
import { revalidatePath } from 'next/cache';
import { obtenerFactura, reenviarFactura, type EstadoFactura } from '@/lib/api/facturas';

export async function accionReenviar(facturaId: string): Promise<{
  ok: boolean;
  error?: string;
  estado?: EstadoFactura;
  mensajeRespuesta?: string | null;
  ultimoResultadoConsulta?: string | null;
  intentosEnvio?: number | null;
}> {
  const resultado = await reenviarFactura(facturaId);

  if (!resultado.ok) {
    return { ok: false, error: resultado.error };
  }

  revalidatePath(`/facturas/${facturaId}`);
  return {
    ok: true,
    estado: resultado.factura?.estado,
    mensajeRespuesta: resultado.factura?.mensajeRespuesta ?? null,
    ultimoResultadoConsulta: resultado.factura?.ultimoResultadoConsulta ?? null,
    intentosEnvio: resultado.factura?.intentosEnvio ?? null,
  };
}

// Estado post-creación (GENERADO/ENVIADO) no es final: el envío a Hacienda puede
// resolverse fuera de la respuesta síncrona del POST — ver ComprobanteHaciendaPollingScheduledJob
// en el backend. Este action solo consulta el estado actual para el polling del cliente.
export async function accionConsultarEstado(facturaId: string): Promise<string | null> {
  const factura = await obtenerFactura(facturaId, false);
  return factura?.estado ?? null;
}
