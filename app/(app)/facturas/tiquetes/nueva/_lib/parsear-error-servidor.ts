// ---------------------------------------------------------------------------
// parsear-error-servidor.ts
// Heuristic 400/404 parser: maps a raw backend message to a wizard step
// and optional campo so the UI can navigate and highlight the right field.
// POST /tiquetes has no 409/503 branch — only 400 (validation) and 404
// (clienteId not found).
// ---------------------------------------------------------------------------

export interface ErrorParsed {
  paso: 1 | 2 | 3;
  campo: string | null;
  mensaje: string;
}

export function parsearErrorServidor(status: number, mensaje: string): ErrorParsed {
  // 404 — referenced resource no longer exists
  if (status === 404) {
    return {
      paso: 1,
      campo: null,
      mensaje:
        'Un recurso referenciado no se encontró. Verificá que el cliente y los productos sigan existiendo.',
    };
  }

  // 400 — heuristic matching on the mensaje string; order matters (most specific first)
  const msg = mensaje.toLowerCase();

  // Step 1 signals
  if (msg.includes('clienteid') || msg.includes('cliente')) {
    return { paso: 1, campo: 'clienteId', mensaje };
  }
  if (msg.includes('condicionventa') || msg.includes('condición de venta')) {
    return { paso: 1, campo: 'condicionVenta', mensaje };
  }
  if (msg.includes('plazocredito') || msg.includes('plazo')) {
    return { paso: 1, campo: 'plazoCredito', mensaje };
  }
  if (msg.includes('mediopago') || msg.includes('medio de pago')) {
    return { paso: 1, campo: 'medioPago', mensaje };
  }
  if (msg.includes('moneda')) {
    return { paso: 1, campo: 'moneda', mensaje };
  }
  if (msg.includes('tipocambio') || msg.includes('tipo de cambio')) {
    return { paso: 1, campo: 'tipoCambio', mensaje };
  }

  // Step 2 signals
  if (
    msg.includes('lineas[') ||
    msg.includes('línea') ||
    msg.includes('productoid') ||
    msg.includes('cantidad') ||
    msg.includes('preciounitario') ||
    msg.includes('exoneracion')
  ) {
    return { paso: 2, campo: null, mensaje };
  }

  // Unknown / domain rule — fallback to Step 1 global banner
  return { paso: 1, campo: null, mensaje };
}
