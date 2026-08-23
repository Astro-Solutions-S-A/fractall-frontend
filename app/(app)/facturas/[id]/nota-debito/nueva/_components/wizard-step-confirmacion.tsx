'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MontoDisplay } from '@/components/dominio/monto-display';
import { CODIGO_REFERENCIA_LABELS } from '@/lib/catalogos-hacienda';

import type { WizardAction, WizardState } from '../reducer';
import {
  calcularSubtotalLinea,
  calcularSubtotalFactura,
  calcularIvaTotal,
  calcularTotalFactura,
} from '../reducer';
import { emitirNotaDebito } from '../acciones';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface WizardStepConfirmacionProps {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

type EstadoEmision = 'inactivo' | 'cargando' | 'exito';

export function WizardStepConfirmacion({ state, dispatch }: WizardStepConfirmacionProps) {
  const router = useRouter();
  const [estadoEmision, setEstadoEmision] = React.useState<EstadoEmision>('inactivo');
  const cargando = estadoEmision !== 'inactivo';

  // Derived totals
  const subtotal = calcularSubtotalFactura(state.lineas);
  const iva = calcularIvaTotal(state.lineas);
  const total = calcularTotalFactura(state.lineas);

  // ---------------------------------------------------------------------------
  // Emit
  // ---------------------------------------------------------------------------

  async function handleEmitir() {
    setEstadoEmision('cargando');
    try {
      const resultado = await emitirNotaDebito(state);

      if (resultado.ok) {
        setEstadoEmision('exito');
        setTimeout(() => {
          router.push(`/facturas/${resultado.facturaId}`);
        }, 1200);
        return;
      }

      dispatch({
        type: 'SET_ERROR_SERVIDOR',
        error: resultado.error,
      });
      dispatch({ type: 'SET_PASO', paso: resultado.error.paso });
      setEstadoEmision('inactivo');
    } catch (error) {
      setEstadoEmision('inactivo');
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {estadoEmision !== 'inactivo' && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background/90 backdrop-blur-sm">
          {estadoEmision === 'cargando' ? (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-sm font-medium">Emitiendo nota de débito...</p>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              <p className="text-sm font-medium">Nota de débito emitida correctamente</p>
            </>
          )}
        </div>
      )}

      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Paso 3 — Confirmación</h2>
        <p className="text-sm text-muted-foreground">
          Revisá los datos antes de emitir. Una vez emitida la nota de débito no se puede modificar.
        </p>
      </div>

      {/* Error from server — shown above emit button */}
      {state.errorServidor && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm space-y-0.5">
          <p className="font-medium text-destructive">
            Error al emitir (paso {state.errorServidor.paso})
          </p>
          <p className="text-destructive/90">{state.errorServidor.mensaje}</p>
        </div>
      )}

      {/* Section 1 — Motivo */}
      <section className="rounded-md border px-4 py-4 space-y-2">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Motivo
        </h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Corrige a</dt>
          <dd className="font-medium font-mono">{state.facturaOrigenConsecutivo}</dd>

          <dt className="text-muted-foreground">Cliente</dt>
          <dd className="font-medium">{state.clienteNombre}</dd>

          <dt className="text-muted-foreground">Código de referencia</dt>
          <dd>
            {state.codigoReferencia} —{' '}
            {CODIGO_REFERENCIA_LABELS[state.codigoReferencia] ?? state.codigoReferencia}
          </dd>

          {state.codigoReferencia === '99' && state.codigoReferenciaOtro && (
            <>
              <dt className="text-muted-foreground">Descripción del motivo</dt>
              <dd>{state.codigoReferenciaOtro}</dd>
            </>
          )}

          {state.razon && (
            <>
              <dt className="text-muted-foreground">Razón</dt>
              <dd>{state.razon}</dd>
            </>
          )}
        </dl>
      </section>

      {/* Section 2 — Líneas */}
      <section className="rounded-md border px-4 py-4 space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Líneas
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="pb-2 text-left font-medium text-muted-foreground">Descripción</th>
                <th className="pb-2 text-right font-medium text-muted-foreground">Cant.</th>
                <th className="pb-2 text-right font-medium text-muted-foreground">
                  Precio unit.
                </th>
                <th className="pb-2 text-right font-medium text-muted-foreground">Descuento</th>
                <th className="pb-2 text-right font-medium text-muted-foreground">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {state.lineas.map((linea, i) => (
                <tr key={i}>
                  <td className="py-2 pr-4">
                    <span>{linea.productoDescripcion ?? '—'}</span>
                    {linea.exoneracionId && (
                      <span className="ml-1.5 text-xs text-muted-foreground">
                        (con exoneración)
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-right tabular-nums">{linea.cantidad}</td>
                  <td className="py-2 text-right">
                    <MontoDisplay monto={linea.precioUnitario} moneda={state.moneda} />
                  </td>
                  <td className="py-2 text-right">
                    {linea.descuentoMonto > 0 ? (
                      <MontoDisplay monto={linea.descuentoMonto} moneda={state.moneda} />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="py-2 text-right font-medium">
                    <MontoDisplay
                      monto={calcularSubtotalLinea(linea)}
                      moneda={state.moneda}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3 — Totales */}
      <section className="rounded-md border px-4 py-4 space-y-2">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Totales
        </h3>
        <dl className="space-y-1 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>
              <MontoDisplay monto={subtotal} moneda={state.moneda} />
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">IVA estimado *</dt>
            <dd>
              <MontoDisplay monto={iva} moneda={state.moneda} />
            </dd>
          </div>
          <div className="flex items-center justify-between border-t pt-2 font-semibold">
            <dt>Total estimado</dt>
            <dd>
              <MontoDisplay monto={total} moneda={state.moneda} />
            </dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">
          * El IVA mostrado es una estimación. El cálculo definitivo lo realiza Hacienda.
        </p>
      </section>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => dispatch({ type: 'SET_PASO', paso: 2 })}
          disabled={cargando}
        >
          ← Anterior
        </Button>
        <Button type="button" onClick={handleEmitir} disabled={cargando}>
          Emitir nota de débito
        </Button>
      </div>
    </div>
  );
}
