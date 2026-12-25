import type { CabysResultado, CabysRespuesta } from '@/lib/api/productos';
import { ErrorSinPermiso, esSinPermiso } from '@/lib/api/sin-permiso';

// ---------------------------------------------------------------------------
// Fetcher — BFF pattern; browser calls Route Handler, never the backend directly
// ---------------------------------------------------------------------------

const TIMEOUT_MS = 15_000;

/**
 * Search CABYS catalog via the BFF Route Handler.
 * Throws on network/HTTP errors or when the backend signals exitosa===false.
 * Returns a (possibly empty) array of CabysResultado.
 */
export async function buscarCabys(q: string, signal?: AbortSignal): Promise<CabysResultado[]> {
  const params = new URLSearchParams({ q, top: '10' });
  const combinedSignal = signal
    ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)])
    : AbortSignal.timeout(TIMEOUT_MS);

  const res = await fetch(`/api/catalogo/cabys?${params.toString()}`, {
    signal: combinedSignal,
  });

  if (esSinPermiso(res)) throw new ErrorSinPermiso();
  if (!res.ok) {
    throw new Error(`Error en búsqueda CABYS: ${res.status}`);
  }

  const body = (await res.json()) as CabysRespuesta;

  if (body.exitosa === false) {
    throw new Error(body.mensajeError ?? 'Error en búsqueda CABYS.');
  }

  return body.cabys;
}
