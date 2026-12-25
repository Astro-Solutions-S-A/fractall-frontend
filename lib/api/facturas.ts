import { fetchAutenticado } from '@/lib/api/fetch';
import { forbiddenSiSinPermiso, mensajeDeError } from '@/lib/api/permiso';

export type EstadoFactura =
  | 'GENERADO'
  | 'FIRMADO'
  | 'ENVIADO'
  | 'ACEPTADO'
  | 'RECHAZADO'
  | 'ERROR';

export interface FacturaResumen {
  id: string;
  consecutivo: string;
  tipoComprobante: string;
  clienteId: string;
  clienteNombre: string;
  ambienteHacienda: string;
  moneda: 'CRC' | 'USD';
  total: number;
  estado: EstadoFactura;
  ultimoResultadoConsulta: string | null;
  fechaEmision: string; // yyyy-MM-dd, fecha calendario de CR (formatearFechaCalendario)
}

export interface PaginaFacturas {
  items: FacturaResumen[];
  nextCursor: string | null;
}

export interface FiltrosFactura {
  cursor?: string;
  estado?: string;
  tipoComprobante?: string;
  clienteId?: string;
  desde?: string;
  hasta?: string;
  limit?: number;
}

interface LineaFactura {
  id: string;
  productoId: string;
  numeroLinea: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  codigoCabysAplicado: string;
  gravadoAplicado: boolean;
  porcentajeImpuestoAplicado: number;
  exoneracionId: string | null;
  porcentajeExoneracionAplicado: number | null;
  montoExoneracionAplicado: number | null;
  tipoTransaccion: string | null;
  unidadMedidaComercial: string | null;
}

interface MedioPago {
  orden: number;
  tipoMedioPago: string;
  medioPagoOtros: string | null;
  totalMedioPago: number;
}

interface OtroCargo {
  orden: number;
  tipoDocumentoOc: string | null;
  nombreTercero: string | null;
  detalle: string | null;
  porcentajeOc: number | null;
  montoCargo: number;
}

export interface FacturaDetalle {
  id: string;
  clienteId: string;
  clienteNombre: string;
  subtotal: number;
  totalImpuesto: number;
  total: number;
  lineas: LineaFactura[];
  comprobanteId: string | null;
  ambienteHacienda: string;
  tipoComprobante: string;
  consecutivo: string;
  claveNumerica: string;
  estado: EstadoFactura;
  fechaEmision: string; // instante ISO-8601 con Z (formatearInstante)
  condicionVentaOtros: string | null;
  codigoActividadReceptor: string | null;
  totalIvaDevuelto: number | null;
  otrosCargos: OtroCargo[];
  informacionReferencia: unknown[];
  mediosPago: MedioPago[];
  codigoRespuesta: string | null;
  mensajeRespuesta: string | null;
  fechaRespuesta: string | null; // instante con Z (formatearInstante)
  ultimoResultadoConsulta: string | null;
  intentosEnvio: number | null;
  facturaReferenciaId: string | null;
  /** Calculated by the backend (ADR-055/ADR-056). Clients must not replicate the rule. */
  reenviable: boolean;
}

// A missing `reenviable` field is treated as false.
function normalizarFactura(data: FacturaDetalle): FacturaDetalle {
  return { ...data, reenviable: data.reenviable === true };
}

export async function obtenerFactura(
  id: string,
  // false en Server Actions (polling): forbidden() solo es válido al renderizar páginas.
  forbiddenEn403 = true
): Promise<FacturaDetalle | null> {
  const res = await fetchAutenticado(`/facturas/${id}`);
  if (forbiddenEn403) forbiddenSiSinPermiso(res);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Error al obtener factura: ${res.status}`);
  return normalizarFactura(await res.json());
}

export async function reenviarFactura(id: string): Promise<{
  ok: boolean;
  factura?: FacturaDetalle;
  error?: string;
}> {
  const res = await fetchAutenticado(`/facturas/${id}/reenviar`, { method: 'POST' });
  if (res.status === 409) {
    const body = await res.json().catch(() => ({ mensaje: 'No se puede reenviar en el estado actual.' }));
    return { ok: false, error: body.mensaje };
  }
  if (res.status === 403) {
    const body = await res.json().catch(() => ({}));
    return { ok: false, error: mensajeDeError(403, body.mensaje) };
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({ mensaje: 'Error al reenviar la factura.' }));
    return { ok: false, error: body.mensaje };
  }
  const factura = normalizarFactura(await res.json());
  return { ok: true, factura };
}

export async function listarFacturas(filtros: FiltrosFactura): Promise<PaginaFacturas> {
  const params = new URLSearchParams();
  if (filtros.cursor) params.set('cursor', filtros.cursor);
  if (filtros.estado) params.set('estado', filtros.estado);
  if (filtros.tipoComprobante) params.set('tipoComprobante', filtros.tipoComprobante);
  if (filtros.clienteId) params.set('clienteId', filtros.clienteId);
  if (filtros.desde) params.set('desde', filtros.desde);
  if (filtros.hasta) params.set('hasta', filtros.hasta);
  if (filtros.limit) params.set('limit', String(filtros.limit));

  const query = params.toString();
  const res = await fetchAutenticado(`/facturas${query ? `?${query}` : ''}`);

  forbiddenSiSinPermiso(res);
  if (!res.ok) {
    return { items: [], nextCursor: null };
  }

  return res.json();
}
