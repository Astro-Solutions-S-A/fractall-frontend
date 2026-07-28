'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import * as z from 'zod';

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
import { accionCrearExoneracion } from './actions';

// ---------------------------------------------------------------------------
// Catalog — 12 exoneración document types
// ---------------------------------------------------------------------------

export const TIPOS_EXONERACION = [
  { value: '01', label: 'Compras autorizadas por la DGT', noAplica: true },
  { value: '02', label: 'Ventas exentas a diplomáticos', noAplica: false },
  { value: '03', label: 'Autorizado por Ley especial', noAplica: false },
  { value: '04', label: 'Exenciones DGH — Autorización Local', noAplica: false },
  { value: '05', label: 'Exenciones DGH — Transitorio V', noAplica: true },
  { value: '06', label: 'Servicios turísticos ICT', noAplica: true },
  { value: '07', label: 'Transitorio XVII (reciclaje)', noAplica: true },
  { value: '08', label: 'Exoneración a Zona Franca', noAplica: false },
  { value: '09', label: 'Servicios complementarios exportación', noAplica: false },
  { value: '10', label: 'Órgano corporaciones municipales', noAplica: false },
  { value: '11', label: 'Exenciones DGH — Autorización Impuesto Local', noAplica: false },
  { value: '99', label: 'Otros', noAplica: false },
] as const;

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

export const ExoneracionFormSchema = z
  .object({
    tipoDocumento: z.string().min(1, 'Seleccioná un tipo'),
    numeroDocumento: z.string().min(1, 'Requerido').max(40, 'Máximo 40 caracteres'),
    nombreInstitucion: z.string().min(1, 'Requerido').max(160, 'Máximo 160 caracteres'),
    numeroArticulo: z.string().max(10, 'Máximo 10 caracteres').optional().or(z.literal('')),
    inciso: z.string().max(10, 'Máximo 10 caracteres').optional().or(z.literal('')),
    nombreInstitucionOtros: z
      .string()
      .max(160, 'Máximo 160 caracteres')
      .optional()
      .or(z.literal('')),
    fechaEmision: z.string().min(1, 'Requerido'),
    fechaVencimiento: z.string().optional().or(z.literal('')),
    porcentajeExoneracion: z
      .number({ invalid_type_error: 'Debe ser un número' })
      .min(0, 'Mínimo 0')
      .max(100, 'Máximo 100'),
  })
  .superRefine((data, ctx) => {
    if (data.tipoDocumento === '99' && !data.nombreInstitucionOtros?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['nombreInstitucionOtros'],
        message: 'Requerido cuando el tipo es "99 — Otros"',
      });
    }
  });

export type ExoneracionFormValues = z.infer<typeof ExoneracionFormSchema>;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface FormularioExoneracionProps {
  clienteId: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function FormularioExoneracion({ clienteId }: FormularioExoneracionProps) {
  const router = useRouter();

  const form = useForm<ExoneracionFormValues>({
    resolver: zodResolver(ExoneracionFormSchema),
    defaultValues: {
      tipoDocumento: '',
      numeroDocumento: '',
      nombreInstitucion: '',
      numeroArticulo: '',
      inciso: '',
      nombreInstitucionOtros: '',
      fechaEmision: '',
      fechaVencimiento: '',
      porcentajeExoneracion: 0,
    },
  });

  const tipoDocumento = useWatch({ control: form.control, name: 'tipoDocumento' });
  const isPending = form.formState.isSubmitting;

  async function handleSubmit(values: ExoneracionFormValues) {
    const resultado = await accionCrearExoneracion(clienteId, values);

    if ('error' in resultado) {
      const { error } = resultado;
      if (error.campo) {
        form.setError(error.campo as keyof ExoneracionFormValues, {
          type: 'server',
          message: error.mensaje,
        });
      } else {
        form.setError('root', { type: 'server', message: error.mensaje });
      }
      return;
    }

    toast.success('Exoneración creada');
    form.reset();
    router.refresh();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {form.formState.errors.root && (
          <p className="text-sm font-medium text-destructive">
            {form.formState.errors.root.message}
          </p>
        )}

        {/* 1. tipoDocumento */}
        <FormField
          control={form.control}
          name="tipoDocumento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de documento *</FormLabel>
              <FormControl>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná un tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPOS_EXONERACION.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.value} — {t.label}
                        {t.noAplica ? ' — (no aplica a FE)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 2. numeroDocumento */}
        <FormField
          control={form.control}
          name="numeroDocumento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número de documento *</FormLabel>
              <FormControl>
                <Input placeholder="Ej: EX-2024-001" maxLength={40} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 3. nombreInstitucion */}
        <FormField
          control={form.control}
          name="nombreInstitucion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre de la institución *</FormLabel>
              <FormControl>
                <Input placeholder="Nombre de la institución" maxLength={160} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 4. numeroArticulo */}
        <FormField
          control={form.control}
          name="numeroArticulo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número de artículo</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: 14"
                  maxLength={10}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 5. inciso */}
        <FormField
          control={form.control}
          name="inciso"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Inciso</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: A"
                  maxLength={10}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 6. nombreInstitucionOtros — always visible, required only when tipo=99 */}
        <FormField
          control={form.control}
          name="nombreInstitucionOtros"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Nombre institución (otros){tipoDocumento === '99' ? ' *' : ''}
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Requerido cuando el tipo es 99 — Otros"
                  maxLength={160}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 7. fechaEmision */}
        <FormField
          control={form.control}
          name="fechaEmision"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fecha de emisión *</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 8. fechaVencimiento */}
        <FormField
          control={form.control}
          name="fechaVencimiento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fecha de vencimiento</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 9. porcentajeExoneracion */}
        <FormField
          control={form.control}
          name="porcentajeExoneracion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Porcentaje de exoneración *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  placeholder="100"
                  {...field}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Creando...' : 'Crear exoneración'}
        </Button>
      </form>
    </Form>
  );
}
