export interface ErrorNormalizado {
  campo?: string;
  mensaje: string;
}

export function normalizarError(status: number, body: unknown): ErrorNormalizado {
  // Confirmado por backend: MensajeResponse { mensaje: string } es el shape
  // uniforme de error en toda la app, incluyendo Autenticación y Empresa.
  if (isMensajeResponse(body)) {
    return { mensaje: body.mensaje };
  }

  // Fallback defensivo — no debería alcanzarse dado el shape confirmado,
  // pero se mantiene por si algún endpoint aún no migrado devuelve
  // ProblemDetail crudo u otra forma no anticipada.
  return { mensaje: mensajePorStatus(status) };
}

function isMensajeResponse(body: unknown): body is { mensaje: string } {
  return typeof body === 'object' && body !== null && 'mensaje' in body &&
    typeof (body as { mensaje: unknown }).mensaje === 'string';
}

function mensajePorStatus(status: number): string {
  switch (status) {
    case 401: return 'Sesión inválida o expirada';
    case 403: return 'No tiene permiso para realizar esta acción';
    case 409: return 'La operación no es válida en el estado actual';
    case 429: return 'Demasiados intentos, intente de nuevo más tarde';
    default: return 'Ocurrió un error inesperado';
  }
}
