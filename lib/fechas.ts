/**
 * Formateo centralizado de fechas (ADR-065).
 *
 * - Instante: momento exacto en UTC (ISO-8601 con `Z`). Se muestra siempre en la zona fiscal
 *   America/Costa_Rica, nunca en la zona del servidor Next.js ni del navegador.
 * - Fecha calendario: día sin hora (`yyyy-MM-dd`, o medianoche sin zona). No se convierte de zona:
 *   se reformatea el texto tal cual.
 *
 * Salida fija `dd/MM/yyyy` y `dd/MM/yyyy HH:mm` (24 h), independiente de los valores por defecto
 * del locale es-CR (que produciría "p. m.").
 */

export const ZONA_FISCAL = 'America/Costa_Rica';
const VACIO = '—';

const formateadorCR = new Intl.DateTimeFormat('es-CR', {
  timeZone: ZONA_FISCAL,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function partesCR(iso: string): Record<string, string> | null {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return null;
  const partes: Record<string, string> = {};
  for (const p of formateadorCR.formatToParts(fecha)) partes[p.type] = p.value;
  return partes;
}

/** Instante (con `Z`) -> `dd/MM/yyyy HH:mm` en America/Costa_Rica. */
export function formatearInstante(iso: string | null | undefined): string {
  if (!iso) return VACIO;
  const p = partesCR(iso);
  if (!p) return VACIO;
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

/** Instante (con `Z`) -> `dd/MM/yyyy` (fecha de Costa Rica). */
export function formatearFechaInstante(iso: string | null | undefined): string {
  if (!iso) return VACIO;
  const p = partesCR(iso);
  if (!p) return VACIO;
  return `${p.day}/${p.month}/${p.year}`;
}

/**
 * Fecha calendario (`yyyy-MM-dd` o `yyyy-MM-ddT00:00:00` sin zona) -> `dd/MM/yyyy`, sin conversión
 * de zona. La hora, si existe, se descarta. Entrada inválida -> '—'.
 */
export function formatearFechaCalendario(valor: string | null | undefined): string {
  if (!valor) return VACIO;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(valor);
  if (!m) return VACIO;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

/**
 * Para LocalDateTime sin zona que el backend define como un instante UTC (p. ej.
 * `ProductoResponse.cabysValidadoEn`): se interpreta como UTC (se agrega `Z`) y se formatea como
 * instante en America/Costa_Rica.
 */
export function formatearInstanteSinZona(valor: string | null | undefined): string {
  if (!valor) return VACIO;
  const conZona = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(valor) ? valor : `${valor}Z`;
  return formatearInstante(conZona);
}
