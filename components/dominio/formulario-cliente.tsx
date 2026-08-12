'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { BloqueUbicacion } from '@/components/dominio/bloque-ubicacion';
import type { ErrorCliente } from '@/lib/api/clientes';
import { consultarContribuyenteHacienda, type ActividadHacienda } from '@/lib/api/hacienda-contribuyente';

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

// Largos válidos de numeroIdentificacion por tipo -- espejo de la cantidad de caracteres de
// TipoIdentificacion#validarNumero en el backend (01 Física=9, 02 Jurídica=10, 03 DIMEX=11 o
// 12, 04 NITE=10). La regla de "solo dígitos" del backend queda deliberadamente SIN replicar
// acá por ahora -- Hacienda podría estar migrando la cédula jurídica a un formato alfanumérico
// (Decreto 44648-MJ), todavía sin confirmar en el documento oficial vigente -- ver
// docs/referencia/ANEXOS_Y_ESTRUCTURAS_V4.4.pdf. Solo queda activa la validación por cantidad
// de caracteres, que no depende de esa incertidumbre.
const LONGITUDES_IDENTIFICACION: Record<string, number[]> = {
  '01': [9],
  '02': [10],
  '03': [11, 12],
  '04': [10],
};

export const ClienteFormSchema = z
  .object({
    nombre: z.string().min(1, 'Requerido').max(255, 'Máximo 255 caracteres'),
    tipoIdentificacion: z.enum(['01', '02', '03', '04'], {
      required_error: 'Seleccioná un tipo',
    }),
    numeroIdentificacion: z.string().min(1, 'Requerido').max(20, 'Máximo 20 caracteres'),
    codigoActividad: z.string().max(6, 'Máximo 6 caracteres').optional().or(z.literal('')),
    codigoProvincia: z.string().max(1, 'Máximo 1 carácter').optional().or(z.literal('')),
    canton: z.string().max(2, 'Máximo 2 caracteres').optional().or(z.literal('')),
    distrito: z.string().max(2, 'Máximo 2 caracteres').optional().or(z.literal('')),
    otrasSenas: z.string().max(300, 'Máximo 300 caracteres').optional().or(z.literal('')),
    telefono: z.string().max(20, 'Máximo 20 caracteres').optional().or(z.literal('')),
    email: z
      .string()
      .email('Email inválido')
      .max(255, 'Máximo 255 caracteres')
      .optional()
      .or(z.literal('')),
    requiereFacturaElectronica: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    const longitudesValidas = LONGITUDES_IDENTIFICACION[data.tipoIdentificacion];
    const numeroLimpio = data.numeroIdentificacion.replace(/[\s-]/g, '');
    if (longitudesValidas && !longitudesValidas.includes(numeroLimpio.length)) {
      ctx.addIssue({
        code: 'custom',
        path: ['numeroIdentificacion'],
        message: `Debe tener ${longitudesValidas.join(' o ')} caracteres para este tipo`,
      });
    }

    const campos = [data.codigoProvincia, data.canton, data.distrito, data.otrasSenas];
    const presentes = campos.filter((c) => c && c.trim().length > 0);

    if (presentes.length > 0 && presentes.length < 4) {
      if (!data.codigoProvincia?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['codigoProvincia'],
          message: 'Requerido si el bloque de ubicación está parcialmente completo',
        });
      }
      if (!data.canton?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['canton'],
          message: 'Requerido si el bloque de ubicación está parcialmente completo',
        });
      }
      if (!data.distrito?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['distrito'],
          message: 'Requerido si el bloque de ubicación está parcialmente completo',
        });
      }
      if (!data.otrasSenas?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['otrasSenas'],
          message: 'Requerido si el bloque de ubicación está parcialmente completo',
        });
      }
    }

    if (
      presentes.length === 4 &&
      data.otrasSenas &&
      data.otrasSenas.trim().length < 5
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['otrasSenas'],
        message: 'Mínimo 5 caracteres',
      });
    }
  });

export type ClienteFormValues = z.infer<typeof ClienteFormSchema>;

// ---------------------------------------------------------------------------
// ActionResult type (mirrors what Server Actions return)
// ---------------------------------------------------------------------------

export type ActionResult = { error: ErrorCliente } | undefined | void;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface FormularioClienteProps {
  modo: 'crear' | 'editar';
  defaultValues?: Partial<ClienteFormValues>;
  onSubmit: (data: ClienteFormValues) => Promise<ActionResult>;
  isLoading?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function FormularioCliente({
  modo,
  defaultValues,
  onSubmit,
  isLoading = false,
}: FormularioClienteProps) {
  const form = useForm<ClienteFormValues>({
    resolver: zodResolver(ClienteFormSchema),
    defaultValues: {
      nombre: '',
      tipoIdentificacion: undefined,
      numeroIdentificacion: '',
      codigoActividad: '',
      codigoProvincia: '',
      canton: '',
      distrito: '',
      otrasSenas: '',
      telefono: '',
      email: '',
      requiereFacturaElectronica: true,
      ...defaultValues,
    },
  });

  const isPending = form.formState.isSubmitting || isLoading;
  const [buscandoHacienda, setBuscandoHacienda] = useState(false);
  const [actividadesHacienda, setActividadesHacienda] = useState<ActividadHacienda[]>([]);
  const numeroIdentificacion = form.watch('numeroIdentificacion');
  const tipoIdentificacion = form.watch('tipoIdentificacion');
  const ultimaBusquedaAutomatica = useRef<string | null>(null);

  // Dispara la búsqueda sola apenas numeroIdentificacion llega al largo exacto que Hacienda
  // espera para el tipoIdentificacion seleccionado (ver LONGITUDES_IDENTIFICACION) -- evita que
  // el usuario tenga que acordarse de tocar "Buscar en Hacienda". El ref evita reintentar la
  // misma consulta en cada render; sigue permitiendo re-disparar si el valor cambia (p. ej.
  // DIMEX pasando de 11 a 12 dígitos tras un primer miss).
  useEffect(() => {
    if (buscandoHacienda) return;
    const numeroLimpio = numeroIdentificacion.replace(/[\s-]/g, '');
    const longitudesValidas = tipoIdentificacion ? LONGITUDES_IDENTIFICACION[tipoIdentificacion] : undefined;
    if (!longitudesValidas?.includes(numeroLimpio.length)) return;
    if (ultimaBusquedaAutomatica.current === numeroLimpio) return;

    ultimaBusquedaAutomatica.current = numeroLimpio;
    void handleBuscarHacienda();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numeroIdentificacion, tipoIdentificacion]);

  async function handleBuscarHacienda() {
    const identificacion = form.getValues('numeroIdentificacion').trim();
    if (!identificacion) {
      form.setError('numeroIdentificacion', {
        type: 'manual',
        message: 'Ingresá un número de identificación para buscar',
      });
      return;
    }

    setBuscandoHacienda(true);
    try {
      const resultado = await consultarContribuyenteHacienda(identificacion);
      if (resultado.exitosa && resultado.nombre) {
        form.setValue('nombre', resultado.nombre, { shouldValidate: true });
        if (resultado.tipoIdentificacion) {
          form.setValue(
            'tipoIdentificacion',
            resultado.tipoIdentificacion as ClienteFormValues['tipoIdentificacion'],
            { shouldValidate: true }
          );
        }

        const activas = (resultado.actividades ?? []).filter((a) => a.estado === 'A');
        setActividadesHacienda(activas);
        const principal = activas.find((a) => a.tipo === 'P') ?? activas[0];
        if (principal) {
          form.setValue('codigoActividad', principal.codigo, { shouldValidate: true });
        }

        toast.success('Datos completados desde Hacienda');
      } else {
        setActividadesHacienda([]);
        toast.error(resultado.mensajeError ?? 'No se encontró esa identificación en Hacienda');
      }
    } catch {
      toast.error('Error al consultar Hacienda. Intentá de nuevo.');
    } finally {
      setBuscandoHacienda(false);
    }
  }

  async function handleSubmit(values: ClienteFormValues) {
    const result = await onSubmit(values);
    if (result && 'error' in result) {
      const { error } = result;
      if (error.campo) {
        form.setError(error.campo as keyof ClienteFormValues, {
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

        {/* 1. nombre */}
        <FormField
          control={form.control}
          name="nombre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre *</FormLabel>
              <FormControl>
                <Input placeholder="Nombre del cliente" maxLength={255} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 2. tipoIdentificacion */}
        <FormField
          control={form.control}
          name="tipoIdentificacion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de identificación *</FormLabel>
              <FormControl>
                <Select value={field.value ?? ''} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná un tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="01">01 — Cédula Física</SelectItem>
                    <SelectItem value="02">02 — Cédula Jurídica</SelectItem>
                    <SelectItem value="03">03 — DIMEX</SelectItem>
                    <SelectItem value="04">04 — NITE</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 3. numeroIdentificacion */}
        <FormField
          control={form.control}
          name="numeroIdentificacion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número de identificación *</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input placeholder="Ej: 101234567" maxLength={20} {...field} />
                </FormControl>
                <Button
                  type="button"
                  variant="outline"
                  disabled={buscandoHacienda}
                  onClick={handleBuscarHacienda}
                >
                  {buscandoHacienda ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Buscar en Hacienda'
                  )}
                </Button>
              </div>
              <FormDescription>
                Completa nombre y tipo de identificación automáticamente si Hacienda encuentra el contribuyente.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 4. codigoActividad */}
        <FormField
          control={form.control}
          name="codigoActividad"
          render={({ field }) =>
            actividadesHacienda.length > 0 ? (
              <FormItem>
                <FormLabel>Código de actividad</FormLabel>
                <FormControl>
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccioná una actividad" />
                    </SelectTrigger>
                    <SelectContent>
                      {actividadesHacienda.map((a) => (
                        <SelectItem key={a.codigo} value={a.codigo}>
                          {a.codigo} — {a.descripcion}
                          {a.tipo === 'P' ? ' (Principal)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormDescription>Actividades económicas activas reportadas por Hacienda.</FormDescription>
                <FormMessage />
              </FormItem>
            ) : (
              <FormItem>
                <FormLabel>Código de actividad</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ej: 460101"
                    maxLength={6}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )
          }
        />

        {/* 5. Bloque de ubicación */}
        <BloqueUbicacion control={form.control} />

        {/* 6. telefono */}
        <FormField
          control={form.control}
          name="telefono"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Teléfono</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: 22223333"
                  maxLength={20}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 7. email */}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="cliente@ejemplo.com"
                  maxLength={255}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 8. requiereFacturaElectronica */}
        <FormField
          control={form.control}
          name="requiereFacturaElectronica"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-md border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Requiere factura electrónica</FormLabel>
                <FormDescription>
                  Indica si este cliente requiere factura electrónica en sus compras.
                </FormDescription>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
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
              ? 'Crear cliente'
              : 'Guardar cambios'}
        </Button>
      </form>
    </Form>
  );
}
