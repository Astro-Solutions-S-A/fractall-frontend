'use server';

import { crearNotaCreditoBff, type CrearNotaCreditoRequest } from '@/lib/api/wizard-nota-credito';
import { parsearErrorServidor } from './_lib/parsear-error-servidor';
import type { WizardState, ErrorWizard } from './reducer';

// ---------------------------------------------------------------------------
// Return type
// ---------------------------------------------------------------------------

export type ResultadoEmision =
  | { ok: true; facturaId: string }
  | { ok: false; error: ErrorWizard };

// ---------------------------------------------------------------------------
// emitirNotaCredito — Server Action
// ---------------------------------------------------------------------------

export async function emitirNotaCredito(state: WizardState): Promise<ResultadoEmision> {
  const request: CrearNotaCreditoRequest = {
    facturaReferenciaId: state.facturaOrigenId,
    codigoReferencia: state.codigoReferencia,
    codigoReferenciaOtro:
      state.codigoReferencia === '99' && state.codigoReferenciaOtro
        ? state.codigoReferenciaOtro
        : undefined,
    razon: state.razon.trim() ? state.razon.trim() : undefined,
    lineas: state.lineas
      .filter((l) => l.seleccionada)
      .map((l) => ({
        lineaFacturaOrigenId: l.lineaFacturaOrigenId,
        cantidad: l.cantidadAcreditar,
      })),
  };

  const resultado = await crearNotaCreditoBff(request);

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
