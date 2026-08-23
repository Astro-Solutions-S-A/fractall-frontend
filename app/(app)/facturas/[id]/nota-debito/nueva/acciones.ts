'use server';

import { crearNotaDebitoBff, type CrearNotaDebitoRequest } from '@/lib/api/wizard-nota-debito';
import { parsearErrorServidor } from './_lib/parsear-error-servidor';
import type { WizardState, ErrorWizard } from './reducer';

// ---------------------------------------------------------------------------
// Return type
// ---------------------------------------------------------------------------

export type ResultadoEmision =
  | { ok: true; facturaId: string }
  | { ok: false; error: ErrorWizard };

// ---------------------------------------------------------------------------
// emitirNotaDebito — Server Action
// ---------------------------------------------------------------------------

export async function emitirNotaDebito(state: WizardState): Promise<ResultadoEmision> {
  const request: CrearNotaDebitoRequest = {
    facturaReferenciaId: state.facturaOrigenId,
    codigoReferencia: state.codigoReferencia,
    codigoReferenciaOtro:
      state.codigoReferencia === '99' && state.codigoReferenciaOtro
        ? state.codigoReferenciaOtro
        : undefined,
    razon: state.razon.trim() ? state.razon.trim() : undefined,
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

  const resultado = await crearNotaDebitoBff(request);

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
