'use client';

import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MontoDisplay } from '@/components/dominio/monto-display';

import type { WizardAction, WizardState, LineaNcSeleccionable } from '../reducer';
import {
  schemaPasoLineas,
  calcularSubtotalAcreditar,
  calcularSubtotalTotalAcreditar,
  calcularIvaTotalAcreditar,
  calcularTotalAcreditar,
} from '../reducer';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface WizardStepLineasProps {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function WizardStepLineas({ state, dispatch }: WizardStepLineasProps) {
  const [error, setError] = React.useState<string | null>(null);

  const subtotal = React.useMemo(
    () => calcularSubtotalTotalAcreditar(state.lineas),
    [state.lineas]
  );
  const ivaEstimado = React.useMemo(
    () => calcularIvaTotalAcreditar(state.lineas),
    [state.lineas]
  );
  const totalEstimado = React.useMemo(
    () => calcularTotalAcreditar(state.lineas),
    [state.lineas]
  );

  function handleSiguiente() {
    const result = schemaPasoLineas.safeParse({ lineas: state.lineas });
    if (!result.success) {
      const firstError = result.error.errors[0];
      setError(firstError?.message ?? 'Corregí los errores en las líneas.');
      return;
    }
    setError(null);
    dispatch({ type: 'SET_PASO', paso: 3 });
  }

  return (
    <div className="space-y-6">

      {/* Error banner */}
      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Aviso de saldo disponible */}
      <p className="text-xs text-muted-foreground">
        * El saldo disponible de la factura origen se valida al emitir.
      </p>

      {/* Móvil: tarjetas apiladas */}
      <div className="md:hidden space-y-3">
        {state.lineas.map((linea, index) => (
          <LineaNcCard key={linea.lineaFacturaOrigenId} linea={linea} index={index} moneda={state.moneda} dispatch={dispatch} />
        ))}
      </div>

      {/* Escritorio: tabla */}
      <div className="hidden md:block rounded-md border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/40 border-b border-border">
              <th className="px-3 py-2 text-left text-xs text-muted-foreground font-medium w-10">
                <span className="sr-only">Incluir</span>
              </th>
              <th className="px-3 py-2 text-left text-xs text-muted-foreground font-medium">#</th>
              <th className="px-3 py-2 text-left text-xs text-muted-foreground font-medium">CABYS</th>
              <th className="px-3 py-2 text-right text-xs text-muted-foreground font-medium">Cant. facturada</th>
              <th className="px-3 py-2 text-right text-xs text-muted-foreground font-medium">P. Unitario</th>
              <th className="px-3 py-2 text-right text-xs text-muted-foreground font-medium">Subtotal original</th>
              <th className="px-3 py-2 text-right text-xs text-muted-foreground font-medium">Cant. a acreditar</th>
              <th className="px-3 py-2 text-right text-xs text-muted-foreground font-medium">Subtotal a acreditar</th>
            </tr>
          </thead>
          <tbody>
            {state.lineas.map((linea, index) => {
              const subtotalLinea = calcularSubtotalAcreditar(linea);
              return (
                <tr
                  key={linea.lineaFacturaOrigenId}
                  className="border-b border-border last:border-0 hover:bg-muted/20"
                >
                  <td className="px-3 py-2">
                    <input
                      id={`seleccionada-${index}`}
                      type="checkbox"
                      checked={linea.seleccionada}
                      onChange={() => dispatch({ type: 'TOGGLE_LINEA', index })}
                      className="accent-primary"
                      aria-label={`Incluir línea ${linea.numeroLinea}`}
                    />
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                    {linea.numeroLinea}
                  </td>
                  <td className="px-3 py-2">
                    <span className="font-mono text-xs">{linea.codigoCabysAplicado}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono">
                    {linea.cantidadOrigen} {linea.unidadMedidaComercial ?? ''}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <MontoDisplay monto={linea.precioUnitario} moneda={state.moneda} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <MontoDisplay monto={linea.subtotalOrigen} moneda={state.moneda} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Input
                      type="number"
                      min={0.001}
                      max={linea.cantidadOrigen}
                      step="any"
                      disabled={!linea.seleccionada}
                      value={linea.cantidadAcreditar}
                      onChange={(e) =>
                        dispatch({
                          type: 'SET_CANTIDAD_ACREDITAR',
                          index,
                          cantidad: e.target.value === '' ? 0 : Number(e.target.value),
                        })
                      }
                      className="w-28 ml-auto text-right"
                    />
                  </td>
                  <td className="px-3 py-2 text-right font-medium">
                    {linea.seleccionada ? (
                      <MontoDisplay monto={subtotalLinea} moneda={state.moneda} />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Persistent totals panel */}
      <div className="rounded-md border border-border bg-muted/30 p-4 space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal a acreditar</span>
          <MontoDisplay monto={subtotal} moneda={state.moneda} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">
            IVA estimado{' '}
            <span className="text-xs">
              *
            </span>
          </span>
          <MontoDisplay monto={ivaEstimado} moneda={state.moneda} />
        </div>
        <div className="flex items-center justify-between border-t border-border pt-2 font-medium">
          <span>Total estimado</span>
          <MontoDisplay monto={totalEstimado} moneda={state.moneda} />
        </div>
        <p className="text-xs text-muted-foreground pt-1">
          * El IVA definitivo lo calcula el sistema
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={() => dispatch({ type: 'SET_PASO', paso: 1 })}
        >
          ← Anterior
        </Button>
        <Button type="button" onClick={handleSiguiente}>
          Siguiente →
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mobile card
// ---------------------------------------------------------------------------

interface LineaNcCardProps {
  linea: LineaNcSeleccionable;
  index: number;
  moneda: WizardState['moneda'];
  dispatch: React.Dispatch<WizardAction>;
}

function LineaNcCard({ linea, index, moneda, dispatch }: LineaNcCardProps) {
  const subtotalLinea = calcularSubtotalAcreditar(linea);

  return (
    <div className="rounded-md border border-border p-3 space-y-3">
      <label
        htmlFor={`seleccionada-movil-${index}`}
        className="flex items-center gap-2 cursor-pointer"
      >
        <input
          id={`seleccionada-movil-${index}`}
          type="checkbox"
          checked={linea.seleccionada}
          onChange={() => dispatch({ type: 'TOGGLE_LINEA', index })}
          className="accent-primary"
        />
        <span className="text-sm font-medium">
          Línea {linea.numeroLinea} · CABYS{' '}
          <span className="font-mono text-xs">{linea.codigoCabysAplicado}</span>
        </span>
      </label>

      <div className="text-sm text-muted-foreground font-mono text-xs">
        {linea.cantidadOrigen} {linea.unidadMedidaComercial ?? ''} ×{' '}
        <MontoDisplay monto={linea.precioUnitario} moneda={moneda} /> ={' '}
        <MontoDisplay monto={linea.subtotalOrigen} moneda={moneda} />
      </div>

      {linea.seleccionada && (
        <div className="space-y-1.5 pt-1">
          <Label htmlFor={`cantidad-movil-${index}`}>Cantidad a acreditar</Label>
          <Input
            id={`cantidad-movil-${index}`}
            type="number"
            min={0.001}
            max={linea.cantidadOrigen}
            step="any"
            value={linea.cantidadAcreditar}
            onChange={(e) =>
              dispatch({
                type: 'SET_CANTIDAD_ACREDITAR',
                index,
                cantidad: e.target.value === '' ? 0 : Number(e.target.value),
              })
            }
          />
          <div className="flex items-center justify-between border-t border-border pt-2">
            <span className="text-sm text-muted-foreground">Subtotal a acreditar</span>
            <MontoDisplay monto={subtotalLinea} moneda={moneda} />
          </div>
        </div>
      )}
    </div>
  );
}
