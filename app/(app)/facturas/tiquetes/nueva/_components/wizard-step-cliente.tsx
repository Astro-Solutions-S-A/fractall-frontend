'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BuscadorCliente } from '@/components/dominio/buscador-cliente';
import type { ClienteResponse } from '@/lib/api/clientes';
import { TIPO_MEDIO_PAGO_LABELS } from '@/lib/catalogos-hacienda';

import type { WizardAction, WizardState } from '../reducer';
import { schemaPaso1, type SchemaPaso1Values } from '../reducer';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface WizardStepClienteProps {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function WizardStepCliente({ state, dispatch }: WizardStepClienteProps) {
  const form = useForm<SchemaPaso1Values>({
    resolver: zodResolver(schemaPaso1),
    defaultValues: {
      clienteId: state.clienteId ?? undefined,
      condicionVenta: (state.condicionVenta as SchemaPaso1Values['condicionVenta']) ?? '01',
      plazoCredito: state.plazoCredito ?? undefined,
      condicionVentaOtros: state.condicionVentaOtros ?? '',
      medioPago: state.medioPago,
      moneda: state.moneda,
      tipoCambio: state.tipoCambio,
    },
  });

  const monedaWatch = form.watch('moneda');
  const condicionVentaWatch = form.watch('condicionVenta');

  // Fetch exoneraciones when client is selected
  async function handleClienteSeleccionado(cliente: ClienteResponse) {
    dispatch({
      type: 'SET_CLIENTE',
      clienteId: cliente.id,
      clienteNombre: cliente.nombre,
      clienteIdentificacion: `${cliente.tipoIdentificacion} ${cliente.numeroIdentificacion}`,
    });
    form.setValue('clienteId', cliente.id, { shouldValidate: true });

    try {
      const res = await fetch(
        `/api/catalogo/clientes/${cliente.id}/exoneraciones?soloVigentes=true`
      );
      if (res.ok) {
        const exoneraciones = await res.json();
        dispatch({ type: 'SET_EXONERACIONES_VIGENTES', exoneraciones });
      }
    } catch {
      // non-blocking: exoneraciones are informational
    }
  }

  function handleQuitarCliente() {
    dispatch({ type: 'QUITAR_CLIENTE' });
    form.setValue('clienteId', undefined, { shouldValidate: true });
  }

  function handleCondicionVentaChange(value: string) {
    form.setValue('condicionVenta', value as SchemaPaso1Values['condicionVenta'], {
      shouldValidate: true,
    });
    dispatch({ type: 'SET_CONDICION_VENTA', condicionVenta: value });
  }

  function handleMedioPagoChange(value: string) {
    form.setValue('medioPago', value, { shouldValidate: true });
    dispatch({ type: 'SET_MEDIO_PAGO', medioPago: value });
  }

  const [cargandoTipoCambio, setCargandoTipoCambio] = React.useState(false);

  async function handleMonedaChange(value: string) {
    const moneda = value as 'CRC' | 'USD';
    form.setValue('moneda', moneda, { shouldValidate: true });

    if (moneda === 'CRC') {
      form.setValue('tipoCambio', 1.0, { shouldValidate: false });
      dispatch({ type: 'SET_MONEDA', moneda, tipoCambio: 1.0 });
      return;
    }

    // USD: prefill from Hacienda API, keep editable
    dispatch({ type: 'SET_MONEDA', moneda, tipoCambio: form.getValues('tipoCambio') });
    setCargandoTipoCambio(true);
    try {
      const res = await fetch('/api/tipo-cambio');
      if (res.ok) {
        const { valor } = await res.json() as { valor: number };
        form.setValue('tipoCambio', valor, { shouldValidate: true });
        dispatch({ type: 'SET_MONEDA', moneda, tipoCambio: valor });
      }
    } catch {
      // non-blocking: user can enter manually
    } finally {
      setCargandoTipoCambio(false);
    }
  }

  function onSubmit(values: SchemaPaso1Values) {
    // Sync all step-1 fields to global state
    dispatch({ type: 'SET_CONDICION_VENTA', condicionVenta: values.condicionVenta });
    dispatch({ type: 'SET_PLAZO_CREDITO', plazoCredito: values.plazoCredito ?? null });
    dispatch({
      type: 'SET_CONDICION_VENTA_OTROS',
      condicionVentaOtros: values.condicionVentaOtros ?? '',
    });
    dispatch({ type: 'SET_MEDIO_PAGO', medioPago: values.medioPago });
    dispatch({
      type: 'SET_MONEDA',
      moneda: values.moneda,
      tipoCambio: values.moneda === 'CRC' ? 1.0 : values.tipoCambio,
    });
    dispatch({ type: 'SET_PASO', paso: 2 });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

        {/* ── Cliente selector (optional — venta de mostrador) ── */}
        <div className="space-y-2">
          <Label>Cliente</Label>
          {!state.clienteNombre && <BuscadorCliente onSeleccionar={handleClienteSeleccionado} />}
          {!state.clienteNombre && (
            <p className="text-xs text-muted-foreground">
              Opcional — dejalo vacío para una venta de mostrador sin receptor identificado.
            </p>
          )}
          {/* Hidden field to register clienteId with RHF */}
          <input type="hidden" {...form.register('clienteId')} />
        </div>

        {/* ── Client summary card ── */}
        {state.clienteNombre && (
          <div className="flex items-start justify-between gap-2 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
            <div className="space-y-0.5">
              <p className="font-medium">{state.clienteNombre}</p>
              <p className="text-muted-foreground">{state.clienteIdentificacion}</p>
            </div>
            <button
              type="button"
              onClick={handleQuitarCliente}
              className="shrink-0 text-xs text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
            >
              Quitar cliente
            </button>
          </div>
        )}

        {/* ── Exoneraciones informational banner ── */}
        {state.exoneracionesVigentes.length > 0 && (
          <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
            Este cliente tiene {state.exoneracionesVigentes.length} exoneración
            {state.exoneracionesVigentes.length > 1 ? 'es' : ''} vigente
            {state.exoneracionesVigentes.length > 1 ? 's' : ''} disponible
            {state.exoneracionesVigentes.length > 1 ? 's' : ''} para aplicar en
            líneas de tiquete.
          </div>
        )}

        {/* ── Condición de venta ── */}
        <FormField
          control={form.control}
          name="condicionVenta"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Condición de venta *</FormLabel>
              <FormControl>
                <Select
                  value={field.value ?? '01'}
                  onValueChange={handleCondicionVentaChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná una condición" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="01">01 — Contado</SelectItem>
                    <SelectItem value="02">02 — Crédito</SelectItem>
                    <SelectItem value="03">03 — Consignación</SelectItem>
                    <SelectItem value="04">04 — Apartado</SelectItem>
                    <SelectItem value="05">05 — Arrendamiento con opción de compra</SelectItem>
                    <SelectItem value="06">06 — Arrendamiento en función financiera</SelectItem>
                    <SelectItem value="99">99 — Otros</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Plazo de crédito (when condicionVenta = '02') */}
        {condicionVentaWatch === '02' && (
          <FormField
            control={form.control}
            name="plazoCredito"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Plazo de crédito (días) *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    placeholder="Ej: 30"
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === '' ? undefined : Number(val));
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Condición venta otros (when condicionVenta = '99') */}
        {condicionVentaWatch === '99' && (
          <FormField
            control={form.control}
            name="condicionVentaOtros"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción de la condición *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Describí la condición de venta"
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* ── Medio de pago ── */}
        <FormField
          control={form.control}
          name="medioPago"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Medio de pago *</FormLabel>
              <FormControl>
                <Select value={field.value ?? '01'} onValueChange={handleMedioPagoChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná un medio de pago" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TIPO_MEDIO_PAGO_LABELS).map(([codigo, etiqueta]) => (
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

        {/* ── Moneda ── */}
        <FormField
          control={form.control}
          name="moneda"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Moneda *</FormLabel>
              <FormControl>
                <Select value={field.value} onValueChange={handleMonedaChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná moneda" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CRC">CRC — Colón costarricense</SelectItem>
                    <SelectItem value="USD">USD — Dólar estadounidense</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* ── Tipo de cambio ── */}
        <FormField
          control={form.control}
          name="tipoCambio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de cambio *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.00001"
                  min={0}
                  disabled={monedaWatch === 'CRC'}
                  {...field}
                  value={monedaWatch === 'CRC' ? '1.00000' : (field.value ?? '')}
                  onChange={(e) => {
                    field.onChange(e.target.value === '' ? undefined : Number(e.target.value));
                  }}
                />
              </FormControl>
              {monedaWatch === 'USD' && (
                <FormDescription>
                  {cargandoTipoCambio
                    ? 'Cargando tipo de cambio de Hacienda...'
                    : 'Prefillado desde Hacienda · Rango esperado: ₡400 – ₡700 por USD · Editable'}
                </FormDescription>
              )}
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
