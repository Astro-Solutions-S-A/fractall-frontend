// ---------------------------------------------------------------------------
// wizard-factura.ts
// Pure server-side BFF fetch helper — called only from Server Actions or
// Route Handlers. Assembles and sends POST /facturas to the backend.
// ---------------------------------------------------------------------------

import { obtenerBackendUrl } from '@/lib/env';
import { mensajeDeError } from '@/lib/api/permiso';

// ---------------------------------------------------------------------------
// Request shape (matches backend FacturaRequest contract)
// ---------------------------------------------------------------------------

interface DescuentoRequest {
  naturalezaDescuento: string;
  montoDescuento: number;
}

interface LineaRequest {
  productoId: string;
  cantidad: number;
  precioUnitario: number;
  exoneracionId?: string;
  descuentos?: DescuentoRequest[];
}

interface MedioPagoRequest {
  tipoMedioPago: string;
  medioPagoOtros?: string;
  totalMedioPago: number;
}

interface IdentificacionTerceroRequest {
  tipo: string;
  numero: string;
}

interface OtroCargoRequest {
  tipoDocumentoOc: string;
  tipoDocumentoOtros?: string;
  detalle?: string;
  montoCargo: number;
  nombreTercero?: string;
  identificacionTercero?: IdentificacionTerceroRequest;
}

export interface CrearFacturaRequest {
  clienteId: string;
  condicionVenta: string;
  plazoCredito?: number;
  condicionVentaOtros?: string;
  moneda: 'CRC' | 'USD';
  tipoCambio: number;
  lineas: LineaRequest[];
  mediosPago: MedioPagoRequest[];
  otrosCargos?: OtroCargoRequest[];
}

// ---------------------------------------------------------------------------
// Response shape
// ---------------------------------------------------------------------------

type CrearFacturaResult =
  | { ok: true; facturaId: string }
  | { ok: false; status: number; mensaje: string };

// ---------------------------------------------------------------------------
// BFF caller
// ---------------------------------------------------------------------------

export async function crearFacturaBff(
  request: CrearFacturaRequest,
  token: string
): Promise<CrearFacturaResult> {
  try {
    const res = await fetch(`${obtenerBackendUrl()}/facturas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(request),
      cache: 'no-store',
    });

    if (res.status === 201) {
      const body = await res.json();
      return { ok: true, facturaId: body.id as string };
    }

    if (res.status === 403 || res.status === 400 || res.status === 404 || res.status === 503) {
      const body = await res.json().catch(() => ({}));
      return {
        ok: false,
        status: res.status,
        mensaje: mensajeDeError(res.status, body.mensaje as string | undefined),
      };
    }

    return { ok: false, status: 500, mensaje: 'Error inesperado' };
  } catch {
    return { ok: false, status: 500, mensaje: 'Error inesperado' };
  }
}
