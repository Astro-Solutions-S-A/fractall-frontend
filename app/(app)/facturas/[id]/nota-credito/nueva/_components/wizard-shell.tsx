'use client';

import * as React from 'react';
import Link from 'next/link';
import { CaretLeft } from '@phosphor-icons/react';

import { wizardReducer, type WizardState } from '../reducer';
import { WizardStepMotivo } from './wizard-step-motivo';
import { WizardStepLineas } from './wizard-step-lineas';
import { WizardStepConfirmacion } from './wizard-step-confirmacion';

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

const PASOS = [
  { numero: 1, etiqueta: 'Motivo' },
  { numero: 2, etiqueta: 'Líneas' },
  { numero: 3, etiqueta: 'Confirmación' },
] as const;

function StepIndicator({ pasoActual }: { pasoActual: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Pasos del formulario">
      <ol className="flex items-center gap-2">
        {PASOS.map((paso, idx) => {
          const isActive = paso.numero === pasoActual;
          const isCompleted = paso.numero < pasoActual;
          return (
            <React.Fragment key={paso.numero}>
              <li className="flex items-center gap-2">
                <span
                  className={[
                    'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold',
                    isCompleted
                      ? 'bg-primary text-primary-foreground'
                      : isActive
                        ? 'border-2 border-primary text-primary'
                        : 'border border-muted-foreground/30 text-muted-foreground',
                  ].join(' ')}
                  aria-current={isActive ? 'step' : undefined}
                >
                  {paso.numero}
                </span>
                <span
                  className={[
                    'text-sm hidden sm:block',
                    isActive ? 'font-medium text-foreground' : 'text-muted-foreground',
                  ].join(' ')}
                >
                  {paso.etiqueta}
                </span>
              </li>
              {idx < PASOS.length - 1 && (
                <div
                  className={[
                    'h-px flex-1 min-w-[1rem]',
                    isCompleted ? 'bg-primary' : 'bg-muted-foreground/20',
                  ].join(' ')}
                  aria-hidden
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

// ---------------------------------------------------------------------------
// Wizard shell
// ---------------------------------------------------------------------------

interface NotaCreditoWizardShellProps {
  estadoInicial: WizardState;
}

export function NotaCreditoWizardShell({ estadoInicial }: NotaCreditoWizardShellProps) {
  const [state, dispatch] = React.useReducer(wizardReducer, estadoInicial);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <Link
          href={`/facturas/${state.facturaOrigenId}`}
          className="inline-flex items-center gap-1 text-sm text-grafito hover:text-tinta mb-4"
        >
          <CaretLeft size={14} />
          Factura
        </Link>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Nueva nota de crédito</h1>
          <p className="text-sm text-muted-foreground">
            Completá los pasos para emitir una nota de crédito sobre la factura{' '}
            {state.facturaOrigenConsecutivo}.
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <StepIndicator pasoActual={state.paso} />

      {/* Server error banner (cross-step) */}
      {state.errorServidor && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <p className="font-medium text-destructive">
                Error en paso {state.errorServidor.paso}
              </p>
              <p className="text-destructive/90">{state.errorServidor.mensaje}</p>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'CLEAR_ERROR' })}
              className="text-destructive/60 hover:text-destructive text-xs underline-offset-4 hover:underline shrink-0"
              aria-label="Cerrar error"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Step content */}
      <div>
        {state.paso === 1 && (
          <WizardStepMotivo state={state} dispatch={dispatch} />
        )}
        {state.paso === 2 && (
          <WizardStepLineas state={state} dispatch={dispatch} />
        )}
        {state.paso === 3 && (
          <WizardStepConfirmacion state={state} dispatch={dispatch} />
        )}
      </div>
    </div>
  );
}
