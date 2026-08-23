// ---------------------------------------------------------------------------
// parsear-error-servidor.ts
// POST /notas-credito responde 400 (validación / reglas de negocio), 404
// (factura no encontrada) y 409 (factura origen no ACEPTADO / monto excede
// el total de la factura origen). A diferencia del parser de ND, acá se
// conoce el texto exacto de cada excepción del backend, así que el matching
// es por substring específico, no heurístico a ciegas.
// ---------------------------------------------------------------------------

export interface ErrorParsed {
  paso: 1 | 2 | 3;
  campo: string | null;
  mensaje: string;
}

export function parsearErrorServidor(status: number, mensaje: string): ErrorParsed {
  const msg = mensaje.toLowerCase();

  // 404 — FacturaNoEncontradaException
  if (status === 404) {
    return {
      paso: 1,
      campo: null,
      mensaje:
        'La factura origen no se encontró. Verificá que siga existiendo.',
    };
  }

  // 409 — FacturaOrigenNoAceptadaException: la factura origen dejó de estar
  // ACEPTADO entre la carga de la página y el envío.
  if (status === 409 && msg.includes('no está en estado aceptado')) {
    return { paso: 1, campo: null, mensaje };
  }

  // 409 — MontoNotaCreditoExcedeOrigenException: el monto acumulado de NCs
  // (incluyendo ésta) excede el total de la factura origen.
  if (status === 409 && msg.includes('excede el total de la factura origen')) {
    return { paso: 2, campo: null, mensaje };
  }

  // 409 fallback — regla de negocio no identificada, mostrar en paso 1
  if (status === 409) {
    return { paso: 1, campo: null, mensaje };
  }

  // 400 — CantidadAcreditadaExcedeOrigenException
  if (msg.includes('excede la cantidad de la línea')) {
    return { paso: 2, campo: null, mensaje };
  }

  // 400 — LineaOrigenNoPerteneceAFacturaException
  if (msg.includes('no pertenece a la factura')) {
    return { paso: 2, campo: null, mensaje };
  }

  // 400 — Bean Validation sobre codigoReferencia/codigoReferenciaOtro/razon
  if (msg.includes('codigoreferencia') || msg.includes('código de referencia')) {
    return { paso: 1, campo: 'codigoReferencia', mensaje };
  }
  if (msg.includes('razon') || msg.includes('razón')) {
    return { paso: 1, campo: 'razon', mensaje };
  }

  // 400 — Bean Validation sobre líneas (mínimo 1, etc.)
  if (msg.includes('lineas[') || msg.includes('línea') || msg.includes('cantidad')) {
    return { paso: 2, campo: null, mensaje };
  }

  // Unknown / domain rule — fallback to Step 1 global banner
  return { paso: 1, campo: null, mensaje };
}
