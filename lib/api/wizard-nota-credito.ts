// ---------------------------------------------------------------------------
// wizard-nota-credito.ts
// Pure server-side BFF fetch helper — called only from Server Actions or
// Route Handlers. Assembles and sends POST /notas-credito to the backend.
// ---------------------------------------------------------------------------

import { fetchAutenticado } from '@/lib/api/fetch';
import { mensajeDeError } from '@/lib/api/permiso';

// ---------------------------------------------------------------------------
// Request shape (matches backend CrearNotaCreditoRequest contract)
// ---------------------------------------------------------------------------

interface LineaRequest {
  lineaFacturaOrigenId: string;
  cantidad: number;
}

export interface CrearNotaCreditoRequest {
  facturaReferenciaId: string;
  codigoReferencia: string;
  codigoReferenciaOtro?: string;
  razon?: string;
  lineas: LineaRequest[];
}

// ---------------------------------------------------------------------------
// Response shape
// ---------------------------------------------------------------------------

type CrearNotaCreditoResult =
  | { ok: true; facturaId: string }
  | { ok: false; status: number; mensaje: string };

// ---------------------------------------------------------------------------
// BFF caller
// ---------------------------------------------------------------------------

export async function crearNotaCreditoBff(
  request: CrearNotaCreditoRequest
): Promise<CrearNotaCreditoResult> {
  try {
    const res = await fetchAutenticado('/notas-credito', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (res.status === 201) {
      const body = await res.json();
      return { ok: true, facturaId: body.id as string };
    }

    if (res.status === 403 || res.status === 400 || res.status === 404 || res.status === 409) {
      const body = await res.json().catch(() => ({}));
      return {
        ok: false,
        status: res.status,
        mensaje: mensajeDeError(res.status, body.mensaje as string | undefined),
      };
    }

    return { ok: false, status: res.status, mensaje: 'Error inesperado' };
  } catch (err) {
    // fetchAutenticado hace redirect('/login') si el refresh de sesión falla —
    // eso lanza un error de control de flujo interno de Next.js (digest
    // NEXT_REDIRECT) que hay que dejar propagar, no tragarlo como si fuera un
    // error de red.
    if (err && typeof err === 'object' && 'digest' in err && typeof err.digest === 'string' && err.digest.startsWith('NEXT_REDIRECT')) {
      throw err;
    }
    return { ok: false, status: 500, mensaje: 'Error inesperado' };
  }
}
