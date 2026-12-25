import { ErrorSinPermiso, esSinPermiso } from '@/lib/api/sin-permiso';

// ---------------------------------------------------------------------------
// Fetcher — BFF pattern; browser calls Route Handler, never the backend directly
// ---------------------------------------------------------------------------

const TIMEOUT_MS = 15_000;

export interface ActividadHacienda {
  codigo: string;
  descripcion: string;
  tipo: string | null;
  estado: string | null;
}

export interface ContribuyenteHacienda {
  nombre: string | null;
  tipoIdentificacion: string | null;
  actividades: ActividadHacienda[] | null;
  exitosa: boolean;
  mensajeError: string | null;
}

/**
 * Consulta un contribuyente en Hacienda por número de identificación, vía el BFF Route
 * Handler. Nunca lanza por "no encontrado" (viaja en {@code exitosa: false}) -- solo por
 * errores de red/HTTP inesperados del propio BFF.
 */
export async function consultarContribuyenteHacienda(
  identificacion: string,
  signal?: AbortSignal
): Promise<ContribuyenteHacienda> {
  const params = new URLSearchParams({ identificacion });
  const combinedSignal = signal
    ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)])
    : AbortSignal.timeout(TIMEOUT_MS);

  const res = await fetch(`/api/catalogo/clientes/consultar-hacienda?${params.toString()}`, {
    signal: combinedSignal,
  });

  if (esSinPermiso(res)) throw new ErrorSinPermiso();
  if (!res.ok) {
    throw new Error(`Error al consultar Hacienda: ${res.status}`);
  }

  return (await res.json()) as ContribuyenteHacienda;
}
