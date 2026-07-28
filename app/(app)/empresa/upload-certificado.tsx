'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useRef, useState } from 'react';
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
import { accionCargarCertificado } from './actions';

const UploadCertificadoSchema = z.object({
  pin: z.string().min(1, 'El PIN es requerido'),
});

type UploadCertificadoValues = z.infer<typeof UploadCertificadoSchema>;

interface Props {
  tieneCertificado: boolean;
}

export function UploadCertificado({ tieneCertificado }: Props) {
  const [isPending, setIsPending] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<UploadCertificadoValues>({
    resolver: zodResolver(UploadCertificadoSchema),
    defaultValues: { pin: '' },
  });

  async function handleSubmit(values: UploadCertificadoValues) {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setFileError('Seleccioná un archivo .p12');
      return;
    }
    setFileError(null);

    const fd = new FormData();
    fd.append('certificado', file);
    fd.append('pin', values.pin);

    setIsPending(true);
    try {
      const result = await accionCargarCertificado(fd);

      // Clear PIN from form state immediately after action completes
      form.resetField('pin');

      if (result && 'error' in result) {
        const { error } = result;
        if (error.campo === 'pin') {
          form.setError('pin', { type: 'server', message: error.mensaje });
        } else {
          form.setError('root', { type: 'server', message: error.mensaje });
        }
      } else {
        if (fileRef.current) fileRef.current.value = '';
        toast.success('Certificado cargado');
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

        {tieneCertificado && (
          <p className="text-sm text-estado-pendiente">
            Ya tiene un certificado cargado. Subir uno nuevo lo reemplazará.
          </p>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            Archivo de certificado (.p12)
          </label>
          <Input
            ref={fileRef}
            type="file"
            accept=".p12"
            className="cursor-pointer"
          />
          {fileError && (
            <p className="text-sm font-medium text-destructive">{fileError}</p>
          )}
        </div>

        <FormField
          control={form.control}
          name="pin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PIN del certificado</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  autoComplete="off"
                  placeholder="PIN de su certificado digital"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Cargando...' : tieneCertificado ? 'Reemplazar certificado' : 'Cargar certificado'}
        </Button>
      </form>
    </Form>
  );
}
