// Presentación del estado ante Hacienda (ADR-066).
// Fuente única de textos: fractall/docs/presentacion-estado-hacienda.md. Copiar literal.
// Módulo puro: sin React ni I/O, para poder verificarlo con un script de node.

export type TonoEstado = 'ninguno' | 'info' | 'advertencia' | 'error';

export type AccionEstado =
  | 'ninguna'
  | 'reenviar'
  | 'reenviar_secundario'
  | 'revisar_configuracion_y_reenviar'
  | 'emitir_nueva';

export interface PresentacionEstado {
  tono: TonoEstado;
  titulo: string | null;
  /** true cuando la tabla indica mostrar mensajeRespuesta del backend. */
  detalle: boolean;
  accion: AccionEstado;
}

export const TEXTO_APOYO: Record<AccionEstado, string | null> = {
  ninguna: null,
  reenviar: 'Use "Reenviar factura" para intentarlo de nuevo.',
  revisar_configuracion_y_reenviar:
    'Revise la credencial y el certificado de Hacienda de la empresa y luego reenvíe la factura.',
  reenviar_secundario:
    'Reenviar el mismo comprobante probablemente dará el mismo resultado. Si la causa indica un dato incorrecto, corríjalo y emita una nueva factura.',
  emitir_nueva:
    'Un comprobante rechazado no tiene efecto fiscal. Corrija los datos y emita una nueva factura.',
};

const SIN_BLOQUE: PresentacionEstado = { tono: 'ninguno', titulo: null, detalle: false, accion: 'ninguna' };

export function describirEstadoHacienda(
  estado: string,
  ultimoResultadoConsulta: string | null,
  intentosEnvio: number | null,
  reenviable: boolean,
): PresentacionEstado {
  switch (estado) {
    case 'ENVIADO':
      // Fila 2; cualquier otro resultado en ENVIADO cae en la fila 1.
      if (ultimoResultadoConsulta === 'ERROR_COMUNICACION') {
        return {
          tono: 'info',
          titulo:
            intentosEnvio == null
              ? 'Hacienda no respondió; el sistema reintentará automáticamente.'
              : `Hacienda no respondió; el sistema reintentará automáticamente (intento ${intentosEnvio} de 10).`,
          detalle: false,
          accion: 'ninguna',
        };
      }
      return SIN_BLOQUE;
    case 'ERROR':
      if (ultimoResultadoConsulta === 'ERROR_CONFIGURACION') {
        return {
          tono: 'advertencia',
          titulo: 'Hay un problema con la credencial o el certificado de Hacienda de la empresa.',
          detalle: true,
          accion: 'revisar_configuracion_y_reenviar',
        };
      }
      if (ultimoResultadoConsulta === 'ERROR_RECEPCION') {
        return {
          tono: 'error',
          titulo: 'Hacienda no aceptó el envío de esta factura.',
          detalle: true,
          accion: 'reenviar_secundario',
        };
      }
      // Fila 3 (ERROR_COMUNICACION, PENDIENTE, null) y fallback para combinaciones no listadas.
      return {
        tono: 'advertencia',
        titulo:
          intentosEnvio == null
            ? 'No se pudo confirmar la factura con Hacienda después de varios intentos.'
            : `No se pudo confirmar la factura con Hacienda después de ${intentosEnvio} intentos.`,
        detalle: true,
        accion: 'reenviar',
      };
    case 'RECHAZADO':
      return { tono: 'error', titulo: 'Hacienda rechazó esta factura.', detalle: true, accion: 'emitir_nueva' };
    case 'FIRMADO':
      if (reenviable) {
        return {
          tono: 'advertencia',
          titulo: 'La factura está firmada pero no se ha enviado a Hacienda.',
          detalle: false,
          accion: 'reenviar',
        };
      }
      return SIN_BLOQUE;
    default:
      // GENERADO, ACEPTADO y estados desconocidos: sin bloque.
      return SIN_BLOQUE;
  }
}

export const MENSAJE_REENVIO_FALLIDO = 'No se puede reenviar la factura en este momento.';

export interface AvisoReenvio {
  tipo: 'exito' | 'info' | 'error' | 'advertencia';
  texto: string;
}

/** Aviso posterior a un reenvío exitoso (HTTP 2xx), según el estado devuelto. */
export function avisoReenvio(
  estado: string,
  ultimoResultadoConsulta: string | null,
  intentosEnvio: number | null,
): AvisoReenvio {
  switch (estado) {
    case 'ACEPTADO':
      return { tipo: 'exito', texto: 'Hacienda aceptó la factura.' };
    case 'ENVIADO':
      return { tipo: 'info', texto: 'Factura enviada; esperando la respuesta de Hacienda.' };
    case 'RECHAZADO':
      return { tipo: 'error', texto: 'Hacienda rechazó la factura.' };
    case 'ERROR': {
      const { titulo } = describirEstadoHacienda('ERROR', ultimoResultadoConsulta, intentosEnvio, true);
      return { tipo: 'advertencia', texto: titulo ?? MENSAJE_REENVIO_FALLIDO };
    }
    default:
      // Estado no previsto tras un reenvío (p. ej. FIRMADO): no afirmar un resultado.
      return { tipo: 'info', texto: 'Factura enviada; esperando la respuesta de Hacienda.' };
  }
}
