// ---------------------------------------------------------------------------
// wizard-tiquete.ts
// Pure server-side BFF fetch helper — called only from Server Actions or
// Route Handlers. Assembles and sends POST /tiquetes to the backend.
// ---------------------------------------------------------------------------

import { fetchAutenticado } from '@/lib/api/fetch';
import { mensajeDeError } from '@/lib/api/permiso';

// ---------------------------------------------------------------------------
// Request shape (matches backend CrearTiqueteRequest contract)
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

export interface CrearTiqueteRequest {
  clienteId?: string;
  condicionVenta?: string;
  plazoCredito?: number;
  condicionVentaOtros?: string;
  totalIvaDevuelto?: number;
  medioPago?: string;
  moneda?: 'CRC' | 'USD';
  tipoCambio?: number;
  lineas: LineaRequest[];
}

// ---------------------------------------------------------------------------
// Response shape
// ---------------------------------------------------------------------------

type CrearTiqueteResult =
  | { ok: true; facturaId: string }
  | { ok: false; status: number; mensaje: string };

// ---------------------------------------------------------------------------
// BFF caller
// ---------------------------------------------------------------------------

export async function crearTiqueteBff(
  request: CrearTiqueteRequest
): Promise<CrearTiqueteResult> {
  try {
    // Diagnóstico temporal: confirmar que el mismo token/mecanismo funciona
    // contra un endpoint ya existente, justo antes de la llamada que falla.
    const chequeo = await fetchAutenticado('/facturas?limit=1');
    console.error(`[crearTiqueteBff] chequeo /facturas?limit=1 -> ${chequeo.status}`);

    const res = await fetchAutenticado('/tiquetes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (res.status === 201) {
      const body = await res.json();
      return { ok: true, facturaId: body.id as string };
    }

    if (res.status === 403 || res.status === 400 || res.status === 404) {
      const body = await res.json().catch(() => ({}));
      console.error(`[crearTiqueteBff] ${res.status}:`, body.mensaje, JSON.stringify(request));
      return {
        ok: false,
        status: res.status,
        mensaje: mensajeDeError(res.status, body.mensaje as string | undefined),
      };
    }

    const rawBody = await res.text().catch(() => '');
    console.error(`[crearTiqueteBff] status inesperado ${res.status} ${res.statusText}:`, rawBody);
    return { ok: false, status: res.status, mensaje: 'Error inesperado' };
  } catch (err) {
    // fetchAutenticado hace redirect('/login') si el refresh de sesión falla —
    // eso lanza un error de control de flujo interno de Next.js (digest
    // NEXT_REDIRECT) que hay que dejar propagar, no tragarlo como si fuera un
    // error de red.
    if (err && typeof err === 'object' && 'digest' in err && typeof err.digest === 'string' && err.digest.startsWith('NEXT_REDIRECT')) {
      throw err;
    }
    console.error('[crearTiqueteBff] excepción en fetch:', err);
    return { ok: false, status: 500, mensaje: 'Error inesperado' };
  }
}
