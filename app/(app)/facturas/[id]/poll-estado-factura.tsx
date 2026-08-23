'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { accionConsultarEstado } from './actions';

const ESTADOS_NO_TERMINALES = new Set(['GENERADO', 'FIRMADO', 'ENVIADO']);
const INTERVALO_MS = 3000;
const MAX_INTENTOS = 20; // ~60s — cubre el caso síncrono/rápido; el job de reconciliación del backend queda como respaldo si Hacienda tarda más.

interface PollEstadoFacturaProps {
  facturaId: string;
  estadoInicial: string;
}

/**
 * Sin salida visual — refresca la página cuando el estado deja de ser
 * GENERADO/FIRMADO/ENVIADO. El POST de creación (Factura/NC/ND/Tiquete, patrón
 * D-B2) puede devolver antes de que Hacienda responda; sin esto, el usuario
 * queda viendo "Enviado" indefinidamente hasta un F5 manual.
 */
export function PollEstadoFactura({ facturaId, estadoInicial }: PollEstadoFacturaProps) {
  const router = useRouter();

  React.useEffect(() => {
    if (!ESTADOS_NO_TERMINALES.has(estadoInicial)) return;

    let cancelado = false;
    let intentos = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    async function consultar() {
      intentos += 1;
      const estado = await accionConsultarEstado(facturaId);
      if (cancelado) return;

      if (!estado || !ESTADOS_NO_TERMINALES.has(estado)) {
        router.refresh();
        return;
      }

      if (intentos < MAX_INTENTOS) {
        timeoutId = setTimeout(consultar, INTERVALO_MS);
      }
    }

    timeoutId = setTimeout(consultar, INTERVALO_MS);
    return () => {
      cancelado = true;
      clearTimeout(timeoutId);
    };
  }, [facturaId, estadoInicial, router]);

  return null;
}
