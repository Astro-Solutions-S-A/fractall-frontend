'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MontoDisplay } from '@/components/dominio/monto-display';
import { TIPO_MEDIO_PAGO_LABELS } from '@/lib/catalogos-hacienda';

import type { WizardAction, WizardState } from '../reducer';
import {
  calcularSubtotalLinea,
  calcularSubtotalFactura,
  calcularIvaTotal,
  calcularTotalFactura,
} from '../reducer';
import { emitirTiquete } from '../acciones';

// ---------------------------------------------------------------------------
// Label helpers
// ---------------------------------------------------------------------------

const CONDICION_VENTA_LABELS: Record<string, string> = {
  '01': 'Contado',
  '02': 'Crédito',
  '03': 'Consignación',
  '04': 'Apartado',
  '05': 'Arrendamiento con opción de compra',
  '06': 'Arrendamiento en función financiera',
  '99': 'Otros',
};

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
      const resultado = await emitirTiquete(state);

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
              <p className="text-sm font-medium">Emitiendo tiquete...</p>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              <p className="text-sm font-medium">Tiquete emitido correctamente</p>
            </>
          )}
        </div>
      )}

      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Paso 3 — Confirmación</h2>
        <p className="text-sm text-muted-foreground">
          Revisá los datos antes de emitir. Una vez emitido el tiquete no se puede modificar.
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

      {/* Section 1 — Cliente */}
      <section className="rounded-md border px-4 py-4 space-y-2">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Cliente
        </h3>
        {state.clienteNombre ? (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Nombre</dt>
            <dd className="font-medium">{state.clienteNombre}</dd>

            <dt className="text-muted-foreground">Identificación</dt>
            <dd>{state.clienteIdentificacion}</dd>

            <dt className="text-muted-foreground">Condición de venta</dt>
            <dd>{CONDICION_VENTA_LABELS[state.condicionVenta] ?? state.condicionVenta}</dd>

            {state.condicionVenta === '02' && state.plazoCredito != null && (
              <>
                <dt className="text-muted-foreground">Plazo de crédito</dt>
                <dd>{state.plazoCredito} días</dd>
              </>
            )}

            {state.condicionVenta === '99' && state.condicionVentaOtros && (
              <>
                <dt className="text-muted-foreground">Condición otros</dt>
                <dd>{state.condicionVentaOtros}</dd>
              </>
            )}

            <dt className="text-muted-foreground">Medio de pago</dt>
            <dd>{TIPO_MEDIO_PAGO_LABELS[state.medioPago] ?? state.medioPago}</dd>

            <dt className="text-muted-foreground">Moneda</dt>
            <dd>{state.moneda}</dd>

            {state.moneda === 'USD' && (
              <>
                <dt className="text-muted-foreground">Tipo de cambio</dt>
                <dd>₡{state.tipoCambio.toFixed(2)} / USD</dd>
              </>
            )}
          </dl>
        ) : (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Receptor</dt>
            <dd className="font-medium">Venta de mostrador (sin cliente)</dd>

            <dt className="text-muted-foreground">Condición de venta</dt>
            <dd>{CONDICION_VENTA_LABELS[state.condicionVenta] ?? state.condicionVenta}</dd>

            {state.condicionVenta === '02' && state.plazoCredito != null && (
              <>
                <dt className="text-muted-foreground">Plazo de crédito</dt>
                <dd>{state.plazoCredito} días</dd>
              </>
            )}

            {state.condicionVenta === '99' && state.condicionVentaOtros && (
              <>
                <dt className="text-muted-foreground">Condición otros</dt>
                <dd>{state.condicionVentaOtros}</dd>
              </>
            )}

            <dt className="text-muted-foreground">Medio de pago</dt>
            <dd>{TIPO_MEDIO_PAGO_LABELS[state.medioPago] ?? state.medioPago}</dd>

            <dt className="text-muted-foreground">Moneda</dt>
            <dd>{state.moneda}</dd>

            {state.moneda === 'USD' && (
              <>
                <dt className="text-muted-foreground">Tipo de cambio</dt>
                <dd>₡{state.tipoCambio.toFixed(2)} / USD</dd>
              </>
            )}
          </dl>
        )}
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

          {/* Dual-currency display — only for USD tickets */}
          {state.moneda === 'USD' && (
            <>
              <div className="flex items-center justify-between pt-2 border-t text-muted-foreground">
                <dt>Total en USD</dt>
                <dd>
                  <MontoDisplay monto={total} moneda="USD" />
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">
                  Equivalente CRC (a ₡{state.tipoCambio.toFixed(2)}/USD)
                </dt>
                <dd>
                  <MontoDisplay monto={total * state.tipoCambio} moneda="CRC" />
                </dd>
              </div>
            </>
          )}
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
          Emitir tiquete
        </Button>
      </div>
    </div>
  );
}
