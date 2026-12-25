'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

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
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { BuscadorCabys } from '@/components/dominio/buscador-cabys';
import { SelectorUnidadMedida } from '@/components/dominio/selector-unidad-medida';
import type { ErrorProducto, UnidadMedida } from '@/lib/api/productos';
import { useSesion } from '@/components/providers/sesion-provider';
import { formatearInstanteSinZona } from '@/lib/fechas';

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

export const ProductoFormSchema = z.object({
  codigo: z.string().min(1, 'Requerido').max(50, 'Máximo 50 caracteres'),
  descripcion: z.string().min(1, 'Requerido').max(255, 'Máximo 255 caracteres'),
  codigoCabys: z.string().min(1, 'Seleccioná un código CABYS'),
  // Store the CABYS label for display — not sent to backend
  descripcionCabys: z.string().optional(),
  codigoUnidadFe: z.string().max(20, 'Máximo 20 caracteres').optional(),
  precioVenta: z
    .number({ invalid_type_error: 'Debe ser un número' })
    .min(0, 'Debe ser mayor o igual a 0'),
  activo: z.boolean().default(true),
});

export type ProductoFormValues = z.infer<typeof ProductoFormSchema>;

// ---------------------------------------------------------------------------
// ActionResult type (mirrors what Server Actions return)
// ---------------------------------------------------------------------------

export type ActionResult =
  | { error: ErrorProducto }
  | undefined
  | void;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface FormularioProductoProps {
  modo: 'crear' | 'editar';
  defaultValues?: Partial<ProductoFormValues>;
  onSubmit: (data: ProductoFormValues) => Promise<ActionResult>;
  isLoading?: boolean;
  /** For edit mode — display cabysValidadoEn as read-only date (response-only field) */
  cabysValidadoEn?: string;
  unidadesMedida?: UnidadMedida[];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function FormularioProducto({
  modo,
  defaultValues,
  onSubmit,
  isLoading = false,
  cabysValidadoEn,
  unidadesMedida = [],
}: FormularioProductoProps) {
  const form = useForm<ProductoFormValues>({
    resolver: zodResolver(ProductoFormSchema),
    defaultValues: {
      codigo: '',
      descripcion: '',
      codigoCabys: '',
      descripcionCabys: '',
      codigoUnidadFe: '',
      precioVenta: 0,
      activo: true,
      ...defaultValues,
    },
  });

  const isPending = form.formState.isSubmitting || isLoading;

  // Backend: PATCH con activo=false exige producto.desactivar además de producto.editar.
  // Sin ese permiso, en edición no se permite apagar el switch (reactivar sí, con producto.editar).
  // En creación no aplica: POST /catalogo/productos solo exige producto.crear.
  const { perfil } = useSesion();
  const sinPermisoDesactivar =
    modo === 'editar' && !perfil.permisos.includes('producto.desactivar');

  async function handleSubmit(values: ProductoFormValues) {
    const result = await onSubmit(values);
    if (result && 'error' in result) {
      const { error } = result;
      if (error.campo) {
        form.setError(error.campo as keyof ProductoFormValues, {
          type: 'server',
          message: error.mensaje,
        });
      } else {
        form.setError('root', { type: 'server', message: error.mensaje });
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Root-level (non-field) server error */}
        {form.formState.errors.root && (
          <p className="text-sm font-medium text-destructive">
            {form.formState.errors.root.message}
          </p>
        )}

        {/* 1. codigo */}
        <FormField
          control={form.control}
          name="codigo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Código *</FormLabel>
              <FormControl>
                <Input placeholder="Ej: PROD-001" maxLength={50} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 2. descripcion */}
        <FormField
          control={form.control}
          name="descripcion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción *</FormLabel>
              <FormControl>
                <Input placeholder="Descripción del producto" maxLength={255} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 3. codigoCabys via BuscadorCabys Controller */}
        <FormField
          control={form.control}
          name="codigoCabys"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Código CABYS *</FormLabel>
              <FormControl>
                <BuscadorCabys
                  value={
                    field.value && form.getValues('descripcionCabys')
                      ? `${field.value} — ${form.getValues('descripcionCabys')}`
                      : field.value
                  }
                  onSeleccion={({ codigo, descripcion }) => {
                    form.setValue('codigoCabys', codigo, { shouldValidate: true });
                    form.setValue('descripcionCabys', descripcion);
                  }}
                />
              </FormControl>
              {cabysValidadoEn && (
                <FormDescription>
                  Validado el{' '}
                  {formatearInstanteSinZona(cabysValidadoEn)}
                </FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 4. codigoUnidadFe */}
        <FormField
          control={form.control}
          name="codigoUnidadFe"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Unidad de medida FE</FormLabel>
              <FormControl>
                {unidadesMedida.length > 0 ? (
                  <SelectorUnidadMedida
                    unidades={unidadesMedida}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                  />
                ) : (
                  <Input
                    placeholder="Ej: Sp, Unid"
                    maxLength={20}
                    {...field}
                    value={field.value ?? ''}
                  />
                )}
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 5. precioVenta */}
        <FormField
          control={form.control}
          name="precioVenta"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Precio de venta *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  {...field}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 6. activo */}
        <FormField
          control={form.control}
          name="activo"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-md border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Activo</FormLabel>
                <FormDescription>
                  Los productos inactivos no aparecen en las facturas.
                  {sinPermisoDesactivar && ' Su rol no permite desactivar productos.'}
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={(v) => {
                    if (sinPermisoDesactivar && !v) return;
                    field.onChange(v);
                  }}
                  disabled={sinPermisoDesactivar && field.value}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending
            ? modo === 'crear'
              ? 'Creando...'
              : 'Guardando...'
            : modo === 'crear'
              ? 'Crear producto'
              : 'Guardar cambios'}
        </Button>
      </form>
    </Form>
  );
}
