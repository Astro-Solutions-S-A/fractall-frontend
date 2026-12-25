// Parte del helper de 403 que es segura para componentes cliente (sin imports de servidor).
// La parte de servidor (forbidden(), exigirPermiso) vive en lib/api/permiso.ts.

export const MENSAJE_SIN_PERMISO = 'No tiene permiso para realizar esta acción.';

export function esSinPermiso(res: { status: number }): boolean {
  return res.status === 403;
}

export class ErrorSinPermiso extends Error {
  constructor(mensaje: string = MENSAJE_SIN_PERMISO) {
    super(mensaje);
    this.name = 'ErrorSinPermiso';
  }
}
