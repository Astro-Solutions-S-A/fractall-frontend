'use server';

import { obtenerTokenSesion } from '@/lib/sesion';
import { crearFacturaBff, type CrearFacturaRequest } from '@/lib/api/wizard-factura';
import { parsearErrorServidor } from './_lib/parsear-error-servidor';
import type { WizardState, ErrorWizard } from './reducer';

// ---------------------------------------------------------------------------
// Return type
// ---------------------------------------------------------------------------

export type ResultadoEmision =
  | { ok: true; facturaId: string }
  | { ok: false; error: ErrorWizard };

// ---------------------------------------------------------------------------
// emitirFactura — Server Action
// ---------------------------------------------------------------------------

export async function emitirFactura(state: WizardState): Promise<ResultadoEmision> {
  const token = await obtenerTokenSesion();
  if (!token) {
    return {
      ok: false,
      error: { paso: 1, campo: null, mensaje: 'Sesión expirada. Iniciá sesión nuevamente.' },
    };
  }

  // Assemble the request from wizard state
  const request: CrearFacturaRequest = {
    clienteId: state.clienteId!,
    condicionVenta: state.condicionVenta,
    plazoCredito:
      state.condicionVenta === '02' && state.plazoCredito != null
        ? state.plazoCredito
        : undefined,
    condicionVentaOtros:
      state.condicionVenta === '99' && state.condicionVentaOtros
        ? state.condicionVentaOtros
        : undefined,
    moneda: state.moneda,
    tipoCambio: state.moneda === 'CRC' ? 1.0 : state.tipoCambio,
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
    mediosPago: state.mediosPago.map((m) => ({
      tipoMedioPago: m.tipoMedioPago,
      medioPagoOtros: m.tipoMedioPago === '99' ? m.medioPagoOtros : undefined,
      totalMedioPago: m.totalMedioPago,
    })),
    otrosCargos:
      state.otrosCargos.length > 0
        ? state.otrosCargos.map((c) => ({
            tipoDocumentoOc: c.tipoDocumentoOc,
            tipoDocumentoOtros:
              c.tipoDocumentoOc === '99' ? c.tipoDocumentoOtros : undefined,
            detalle: c.detalle || undefined,
            montoCargo: c.montoCargo,
            nombreTercero: c.nombreTercero || undefined,
            identificacionTercero: c.identificacionNumero
              ? { tipo: c.identificacionTipo, numero: c.identificacionNumero }
              : undefined,
          }))
        : undefined,
  };

  const resultado = await crearFacturaBff(request, token);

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
