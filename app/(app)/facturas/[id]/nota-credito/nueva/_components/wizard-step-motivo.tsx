'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CODIGO_REFERENCIA_LABELS } from '@/lib/catalogos-hacienda';

import type { WizardAction, WizardState } from '../reducer';
import { schemaPasoMotivo, type SchemaPasoMotivoValues } from '../reducer';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface WizardStepMotivoProps {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function WizardStepMotivo({ state, dispatch }: WizardStepMotivoProps) {
  const form = useForm<SchemaPasoMotivoValues>({
    resolver: zodResolver(schemaPasoMotivo),
    defaultValues: {
      codigoReferencia:
        (state.codigoReferencia as SchemaPasoMotivoValues['codigoReferencia']) || undefined,
      codigoReferenciaOtro: state.codigoReferenciaOtro,
      razon: state.razon,
    },
  });

  const codigoReferenciaWatch = form.watch('codigoReferencia');

  function handleCodigoReferenciaChange(value: string) {
    form.setValue('codigoReferencia', value as SchemaPasoMotivoValues['codigoReferencia'], {
      shouldValidate: true,
    });
    dispatch({ type: 'SET_CODIGO_REFERENCIA', codigoReferencia: value });
  }

  function onSubmit(values: SchemaPasoMotivoValues) {
    dispatch({ type: 'SET_CODIGO_REFERENCIA', codigoReferencia: values.codigoReferencia });
    dispatch({
      type: 'SET_CODIGO_REFERENCIA_OTRO',
      codigoReferenciaOtro: values.codigoReferenciaOtro ?? '',
    });
    dispatch({ type: 'SET_RAZON', razon: values.razon ?? '' });
    dispatch({ type: 'SET_PASO', paso: 2 });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

        {/* ── Factura origen summary (read-only) ── */}
        <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-sm space-y-0.5">
          <p>
            <span className="text-muted-foreground">Acredita a:</span>{' '}
            <span className="font-medium font-mono">{state.facturaOrigenConsecutivo}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Cliente:</span>{' '}
            <span className="font-medium">{state.clienteNombre}</span>
          </p>
        </div>

        {/* ── Código de referencia ── */}
        <FormField
          control={form.control}
          name="codigoReferencia"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Código de referencia *</FormLabel>
              <FormControl>
                <Select value={field.value ?? ''} onValueChange={handleCodigoReferenciaChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná un código" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CODIGO_REFERENCIA_LABELS).map(([codigo, etiqueta]) => (
                      <SelectItem key={codigo} value={codigo}>
                        {codigo} — {etiqueta}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Código de referencia otro (when codigoReferencia = '99') */}
        {codigoReferenciaWatch === '99' && (
          <FormField
            control={form.control}
            name="codigoReferenciaOtro"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción del motivo *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Describí el motivo de la nota de crédito"
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* ── Razón (opcional) ── */}
        <FormField
          control={form.control}
          name="razon"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Razón *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Motivo de la nota de crédito"
                  maxLength={180}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* ── Navigation ── */}
        <div className="flex justify-end">
          <Button type="submit">
            Siguiente →
          </Button>
        </div>
      </form>
    </Form>
  );
}
