'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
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
import { accionConfigurarCredenciales } from './actions';

const CredencialesSchema = z.object({
  ambiente: z.enum(['SANDBOX', 'PRODUCCION'], { required_error: 'Requerido' }),
  usuarioHacienda: z.string().min(1, 'Requerido').max(255, 'Máximo 255 caracteres'),
  password: z.string().min(1, 'Requerido'),
});

export type CredencialesFormValues = z.infer<typeof CredencialesSchema>;

export function FormularioCredenciales() {
  const [isPending, setIsPending] = useState(false);

  const form = useForm<CredencialesFormValues>({
    resolver: zodResolver(CredencialesSchema),
    defaultValues: {
      ambiente: 'SANDBOX',
      usuarioHacienda: '',
      password: '',
    },
  });

  async function handleSubmit(values: CredencialesFormValues) {
    setIsPending(true);
    try {
      const result = await accionConfigurarCredenciales(values);

      form.resetField('password');

      if (result && 'error' in result) {
        const { error } = result;
        if (error.campo) {
          form.setError(error.campo as keyof CredencialesFormValues, {
            type: 'server',
            message: error.mensaje,
          });
        } else {
          form.setError('root', { type: 'server', message: error.mensaje });
        }
      } else {
        form.resetField('usuarioHacienda');
        toast.success('Credenciales configuradas');
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {form.formState.errors.root && (
          <p className="text-sm font-medium text-destructive">
            {form.formState.errors.root.message}
          </p>
        )}

        <FormField
          control={form.control}
          name="ambiente"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ambiente</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione un ambiente" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="SANDBOX">Sandbox</SelectItem>
                  <SelectItem value="PRODUCCION">Producción</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="usuarioHacienda"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Usuario de Hacienda</FormLabel>
              <FormControl>
                <Input
                  autoComplete="off"
                  placeholder="Usuario del ATV"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contraseña de Hacienda</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  autoComplete="off"
                  placeholder="Contraseña del ATV"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Configurando...' : 'Guardar credenciales'}
        </Button>
      </form>
    </Form>
  );
}
