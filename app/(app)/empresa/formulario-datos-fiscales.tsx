'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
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
import type { EmpresaResponse } from '@/lib/api/empresa';
import { useUbicacionCascada } from '@/hooks/use-ubicacion-cascada';
import { consultarContribuyenteHacienda, type ActividadHacienda } from '@/lib/api/hacienda-contribuyente';
import { accionActualizarDatosFiscales } from './actions';

const DatosFiscalesSchema = z.object({
  razonSocial: z.string().max(255, 'Máximo 255 caracteres').optional().or(z.literal('')),
  nombreComercial: z.string().max(255, 'Máximo 255 caracteres').optional().or(z.literal('')),
  numeroIdentificacion: z.string().max(20, 'Máximo 20 caracteres').optional().or(z.literal('')),
  tipoIdentificacion: z.enum(['01', '02', '03', '04']).optional().or(z.literal('')),
  codigoActividad: z.string().max(6, 'Máximo 6 caracteres').optional().or(z.literal('')),
  codigoProvincia: z.string().max(1, 'Máximo 1 carácter').optional().or(z.literal('')),
  canton: z.string().max(2, 'Máximo 2 caracteres').optional().or(z.literal('')),
  distrito: z.string().max(2, 'Máximo 2 caracteres').optional().or(z.literal('')),
  barrio: z.string().max(100, 'Máximo 100 caracteres').optional().or(z.literal('')),
  otrasSenas: z.string().max(300, 'Máximo 300 caracteres').optional().or(z.literal('')),
  telefono: z.string().max(20, 'Máximo 20 caracteres').optional().or(z.literal('')),
  email: z
    .string()
    .email('Email inválido')
    .max(255, 'Máximo 255 caracteres')
    .optional()
    .or(z.literal('')),
});

export type DatosFiscalesFormValues = z.infer<typeof DatosFiscalesSchema>;

interface Props {
  empresa: EmpresaResponse;
}

export function FormularioDatosFiscales({ empresa }: Props) {
  const [isPending, setIsPending] = useState(false);
  const [buscandoHacienda, setBuscandoHacienda] = useState(false);
  const [actividadesHacienda, setActividadesHacienda] = useState<ActividadHacienda[]>([]);

  const form = useForm<DatosFiscalesFormValues>({
    resolver: zodResolver(DatosFiscalesSchema),
    defaultValues: {
      razonSocial: empresa.razonSocial ?? '',
      nombreComercial: empresa.nombreComercial ?? '',
      numeroIdentificacion: empresa.numeroIdentificacion ?? '',
      tipoIdentificacion: (empresa.tipoIdentificacion as DatosFiscalesFormValues['tipoIdentificacion']) ?? '',
      codigoActividad: empresa.codigoActividad ?? '',
      codigoProvincia: empresa.codigoProvincia ?? '',
      canton: empresa.canton ?? '',
      distrito: empresa.distrito ?? '',
      barrio: empresa.barrio ?? '',
      otrasSenas: empresa.otrasSenas ?? '',
      telefono: empresa.telefono ?? '',
      email: empresa.email ?? '',
    },
  });

  const codigoProvincia = form.watch('codigoProvincia') ?? '';
  const canton = form.watch('canton') ?? '';
  const { provincias, cantones, distritos } = useUbicacionCascada(codigoProvincia, canton);

  async function handleBuscarHacienda() {
    const identificacion = form.getValues('numeroIdentificacion')?.trim();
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
        form.setValue('razonSocial', resultado.nombre, { shouldValidate: true });
        if (resultado.tipoIdentificacion) {
          form.setValue(
            'tipoIdentificacion',
            resultado.tipoIdentificacion as DatosFiscalesFormValues['tipoIdentificacion'],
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

  async function handleSubmit(values: DatosFiscalesFormValues) {
    setIsPending(true);
    try {
      const result = await accionActualizarDatosFiscales(values);
      if (result && 'error' in result) {
        const { error } = result;
        if (error.campo) {
          form.setError(error.campo as keyof DatosFiscalesFormValues, {
            type: 'server',
            message: error.mensaje,
          });
        } else {
          form.setError('root', { type: 'server', message: error.mensaje });
        }
      } else {
        toast.success('Datos actualizados');
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {form.formState.errors.root && (
          <p className="text-sm font-medium text-destructive">
            {form.formState.errors.root.message}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="razonSocial"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Razón social</FormLabel>
                <FormControl>
                  <Input placeholder="Nombre jurídico de la empresa" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="nombreComercial"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Nombre comercial</FormLabel>
                <FormControl>
                  <Input placeholder="Nombre que aparece en las facturas" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tipoIdentificacion"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de identificación</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? ''}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccioná un tipo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="01">Cédula física</SelectItem>
                    <SelectItem value="02">Cédula jurídica</SelectItem>
                    <SelectItem value="03">DIMEX</SelectItem>
                    <SelectItem value="04">NITE</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="numeroIdentificacion"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Número de identificación</FormLabel>
                <div className="flex gap-2">
                  <FormControl>
                    <Input placeholder="Sin guiones ni espacios" maxLength={20} {...field} value={field.value ?? ''} />
                  </FormControl>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={buscandoHacienda}
                    onClick={handleBuscarHacienda}
                  >
                    {buscandoHacienda ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Buscar en Hacienda'}
                  </Button>
                </div>
                <FormDescription>
                  Completa razón social y tipo de identificación automáticamente si Hacienda encuentra el contribuyente.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="codigoActividad"
            render={({ field }) =>
              actividadesHacienda.length > 0 ? (
                <FormItem>
                  <FormLabel>Código de actividad</FormLabel>
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccioná una actividad" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {actividadesHacienda.map((a) => (
                        <SelectItem key={a.codigo} value={a.codigo}>
                          {a.codigo} — {a.descripcion}
                          {a.tipo === 'P' ? ' (Principal)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Actividades económicas activas reportadas por Hacienda.</FormDescription>
                  <FormMessage />
                </FormItem>
              ) : (
                <FormItem>
                  <FormLabel>Código de actividad</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: 721001" maxLength={6} {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )
            }
          />

          <FormField
            control={form.control}
            name="telefono"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                  <Input placeholder="Ej: 22220000" maxLength={20} {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Correo electrónico</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="empresa@ejemplo.com" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <fieldset className="space-y-4 rounded-md border border-arena p-4">
          <legend className="px-1 text-sm font-medium text-grafito">Ubicación</legend>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="codigoProvincia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Provincia</FormLabel>
                  <Select
                    value={field.value ?? ''}
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue('canton', '');
                      form.setValue('distrito', '');
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccioná una provincia" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {provincias.map((p) => (
                        <SelectItem key={p.codigo} value={p.codigo}>
                          {p.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="canton"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cantón</FormLabel>
                  <Select
                    value={field.value ?? ''}
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue('distrito', '');
                    }}
                    disabled={!codigoProvincia}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            codigoProvincia ? 'Seleccioná un cantón' : 'Elegí primero una provincia'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {cantones.map((c) => (
                        <SelectItem key={c.codigo} value={c.codigo}>
                          {c.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="distrito"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Distrito</FormLabel>
                  <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={!canton}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={canton ? 'Seleccioná un distrito' : 'Elegí primero un cantón'}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {distritos.map((d) => (
                        <SelectItem key={d.codigo} value={d.codigo}>
                          {d.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="barrio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Barrio</FormLabel>
                  <FormControl>
                    <Input placeholder="Nombre del barrio" maxLength={100} {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="otrasSenas"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Otras señas</FormLabel>
                  <FormControl>
                    <Input placeholder="Descripción adicional de la dirección" maxLength={300} {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </fieldset>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Guardando...' : 'Guardar cambios'}
        </Button>
      </form>
    </Form>
  );
}
