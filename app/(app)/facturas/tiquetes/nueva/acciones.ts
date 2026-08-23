'use server';

import { crearTiqueteBff, type CrearTiqueteRequest } from '@/lib/api/wizard-tiquete';
import { parsearErrorServidor } from './_lib/parsear-error-servidor';
import type { WizardState, ErrorWizard } from './reducer';

// ---------------------------------------------------------------------------
// Return type
// ---------------------------------------------------------------------------

export type ResultadoEmision =
  | { ok: true; facturaId: string }
  | { ok: false; error: ErrorWizard };

// ---------------------------------------------------------------------------
// emitirTiquete — Server Action
// ---------------------------------------------------------------------------

export async function emitirTiquete(state: WizardState): Promise<ResultadoEmision> {
  // Assemble the request from wizard state
  const request: CrearTiqueteRequest = {
    clienteId: state.clienteId ?? undefined,
    condicionVenta: state.condicionVenta,
    plazoCredito:
      state.condicionVenta === '02' && state.plazoCredito != null
        ? state.plazoCredito
        : undefined,
    condicionVentaOtros:
      state.condicionVenta === '99' && state.condicionVentaOtros
        ? state.condicionVentaOtros
        : undefined,
    medioPago: state.medioPago,
    moneda: state.moneda,
    tipoCambio: state.moneda === 'CRC' ? undefined : state.tipoCambio,
    lineas: state.lineas.map((l) => ({
      productoId: l.productoId!,
      cantidad: l.cantidad,
      precioUnitario: l.precioUnitario,
      exoneracionId: l.exoneracionId ?? undefined,
      descuentos:
        l.descuentoMonto > 0
          ? [{ naturalezaDescuento: l.descuentoRazon, montoDescuento: l.descuentoMonto }]
          : undefined,
    })),
  };

  const resultado = await crearTiqueteBff(request);

  if (resultado.ok) {
    return { ok: true, facturaId: resultado.facturaId };
  }

  const errParsed = parsearErrorServidor(resultado.status, resultado.mensaje);
  return {
    ok: false,
    error: {
      paso: errParsed.paso,
      campo: errParsed.campo,
      mensaje: errParsed.mensaje,
    },
  };
}
