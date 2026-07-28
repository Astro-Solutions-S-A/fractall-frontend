'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MontoDisplay } from '@/components/dominio/monto-display';

import type { WizardAction, WizardState } from '../reducer';
import {
  schemaPaso2,
  calcularSubtotalFactura,
  calcularIvaTotal,
  calcularTotalFactura,
} from '../reducer';
import { LineaRow } from './linea-row';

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

  const subtotal = React.useMemo(() => calcularSubtotalFactura(state.lineas), [state.lineas]);
  const ivaEstimado = React.useMemo(() => calcularIvaTotal(state.lineas), [state.lineas]);
  const totalEstimado = React.useMemo(() => calcularTotalFactura(state.lineas, state.otrosCargos), [state.lineas, state.otrosCargos]);

  function handleSiguiente() {
    const result = schemaPaso2.safeParse({ lineas: state.lineas });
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

      {/* Line rows */}
      <div className="space-y-4">
        {state.lineas.map((linea, index) => (
          <LineaRow
            key={index}
            index={index}
            linea={linea}
            exoneracionesVigentes={state.exoneracionesVigentes}
            moneda={state.moneda}
            dispatch={dispatch}
            isOnlyLine={state.lineas.length === 1}
          />
        ))}
      </div>

      {/* Add line button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => dispatch({ type: 'ADD_LINEA' })}
        className="w-full"
      >
        <Plus className="mr-2 h-4 w-4" />
        Agregar línea
      </Button>

      {/* Persistent totals panel */}
      <div className="rounded-md border border-border bg-muted/30 p-4 space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal</span>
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
