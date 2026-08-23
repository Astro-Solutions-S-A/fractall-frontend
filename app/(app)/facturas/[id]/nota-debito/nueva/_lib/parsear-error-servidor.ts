// ---------------------------------------------------------------------------
// parsear-error-servidor.ts
// Heuristic 400/404/409 parser: maps a raw backend message to a wizard step
// and optional campo so the UI can navigate and highlight the right field.
// POST /notas-debito responde 400 (validación), 404 (recurso no encontrado)
// y 409 (FacturaOrigenNoAceptadaException — la factura origen ya no está
// ACEPTADO, posible condición de carrera aunque la UI valide al cargar).
// ---------------------------------------------------------------------------

export interface ErrorParsed {
  paso: 1 | 2 | 3;
  campo: string | null;
  mensaje: string;
}

export function parsearErrorServidor(status: number, mensaje: string): ErrorParsed {
  // 409 — la factura origen dejó de estar ACEPTADO entre la carga de la
  // página y el envío. No hay forma confiable de distinguir el mensaje del
  // backend, así que se muestra tal cual en el paso 1.
  if (status === 409) {
    return { paso: 1, campo: null, mensaje };
  }

  // 404 — referenced resource no longer exists
  if (status === 404) {
    return {
      paso: 1,
      campo: null,
      mensaje:
        'Un recurso referenciado no se encontró. Verificá que la factura origen y los productos sigan existiendo.',
    };
  }

  // 400 — heuristic matching on the mensaje string; order matters (most specific first)
  const msg = mensaje.toLowerCase();

  // Step 1 signals
  if (msg.includes('codigoreferencia') || msg.includes('código de referencia')) {
    return { paso: 1, campo: 'codigoReferencia', mensaje };
  }
  if (msg.includes('razon') || msg.includes('razón')) {
    return { paso: 1, campo: 'razon', mensaje };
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
