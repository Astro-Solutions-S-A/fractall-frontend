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
import { accionConfigurarCredenciales } from './actions';

const CredencialesSchema = z.object({
  usuarioHacienda: z.string().min(1, 'Requerido').max(255, 'Máximo 255 caracteres'),
  password: z.string().min(1, 'Requerido'),
});

export type CredencialesFormValues = z.infer<typeof CredencialesSchema>;

export function FormularioCredenciales() {
  const [isPending, setIsPending] = useState(false);

  const form = useForm<CredencialesFormValues>({
    resolver: zodResolver(CredencialesSchema),
    defaultValues: {
      usuarioHacienda: '',
      password: '',
    },
  });

  async function handleSubmit(values: CredencialesFormValues) {
    setIsPending(true);
    try {
      const result = await accionConfigurarCredenciales(values);

      // Clear password from form state immediately after action completes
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
          name="usuarioHacienda"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Usuario de Hacienda</FormLabel>
              <FormControl>
                <Input
                  autoComplete="off"
                  placeholder="Usuario del ATV (sandbox)"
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
                  placeholder="Contraseña del ATV (sandbox)"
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
