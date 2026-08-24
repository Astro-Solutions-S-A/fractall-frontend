'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import * as z from 'zod';

import type { AmbienteHacienda, EstadoPorAmbiente } from '@/lib/api/empresa';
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
import { accionCambiarAmbiente, accionCargarCertificado, accionConfigurarCredenciales } from './actions';

const CertificadoSchema = z.object({
  pin: z.string().min(1, 'El PIN es requerido'),
});

const CredencialesSchema = z.object({
  usuarioHacienda: z.string().min(1, 'Requerido').max(255, 'Máximo 255 caracteres'),
  password: z.string().min(1, 'Requerido'),
});

type CertificadoValues = z.infer<typeof CertificadoSchema>;
type CredencialesValues = z.infer<typeof CredencialesSchema>;

interface Props {
  ambienteActivo: AmbienteHacienda;
  certificadoPorAmbiente: EstadoPorAmbiente;
  credencialesPorAmbiente: EstadoPorAmbiente;
}

const CLAVE_POR_AMBIENTE: Record<AmbienteHacienda, keyof EstadoPorAmbiente> = {
  SANDBOX: 'sandbox',
  PRODUCCION: 'produccion',
};

export function FormularioConfiguracionHacienda({
  ambienteActivo,
  certificadoPorAmbiente,
  credencialesPorAmbiente,
}: Props) {
  // Un solo selector para toda la sección: el ambiente elegido acá es tanto "cuál
  // estoy viendo/editando" como el que recibiría el certificado/credenciales que
  // se suban — evita el desajuste de tener dos selectores de ambiente
  // desincronizados en la misma página.
  const [ambiente, setAmbiente] = useState<AmbienteHacienda>(ambienteActivo);
  const [isPendingActivar, setIsPendingActivar] = useState(false);

  const esAmbienteActivo = ambiente === ambienteActivo;
  const claveAmbiente = CLAVE_POR_AMBIENTE[ambiente];
  const tieneCertificado = certificadoPorAmbiente[claveAmbiente];
  const tieneCredenciales = credencialesPorAmbiente[claveAmbiente];

  const [isPendingCert, setIsPendingCert] = useState(false);
  const [isPendingCred, setIsPendingCred] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleActivarAmbiente() {
    setIsPendingActivar(true);
    try {
      const result = await accionCambiarAmbiente(ambiente);
      if (result && 'error' in result) {
        toast.error(result.error.mensaje);
      } else {
        toast.success(`Ambiente ${ambiente === 'SANDBOX' ? 'Sandbox' : 'Producción'} activado`);
      }
    } finally {
      setIsPendingActivar(false);
    }
  }

  const formCert = useForm<CertificadoValues>({
    resolver: zodResolver(CertificadoSchema),
    defaultValues: { pin: '' },
  });

  const formCred = useForm<CredencialesValues>({
    resolver: zodResolver(CredencialesSchema),
    defaultValues: { usuarioHacienda: '', password: '' },
  });

  async function handleSubmitCertificado(values: CertificadoValues) {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setFileError('Seleccioná un archivo .p12');
      return;
    }
    setFileError(null);

    const fd = new FormData();
    fd.append('certificado', file);
    fd.append('pin', values.pin);
    fd.append('ambiente', ambiente);

    setIsPendingCert(true);
    try {
      const result = await accionCargarCertificado(fd);
      formCert.resetField('pin');

      if (result && 'error' in result) {
        const { error } = result;
        if (error.campo === 'pin') {
          formCert.setError('pin', { type: 'server', message: error.mensaje });
        } else {
          formCert.setError('root', { type: 'server', message: error.mensaje });
        }
      } else {
        if (fileRef.current) fileRef.current.value = '';
        toast.success('Certificado cargado');
      }
    } finally {
      setIsPendingCert(false);
    }
  }

  async function handleSubmitCredenciales(values: CredencialesValues) {
    setIsPendingCred(true);
    try {
      const result = await accionConfigurarCredenciales({
        ambiente,
        usuarioHacienda: values.usuarioHacienda,
        password: values.password,
      });

      formCred.resetField('password');

      if (result && 'error' in result) {
        const { error } = result;
        if (error.campo && error.campo in values) {
          formCred.setError(error.campo as keyof CredencialesValues, {
            type: 'server',
            message: error.mensaje,
          });
        } else {
          formCred.setError('root', { type: 'server', message: error.mensaje });
        }
      } else {
        formCred.resetField('usuarioHacienda');
        toast.success('Credenciales configuradas');
      }
    } finally {
      setIsPendingCred(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <label className="text-sm font-medium leading-none">Ambiente</label>
        <div className="flex items-center gap-3">
          <Select value={ambiente} onValueChange={(v) => setAmbiente(v as AmbienteHacienda)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SANDBOX">Sandbox</SelectItem>
              <SelectItem value="PRODUCCION">Producción</SelectItem>
            </SelectContent>
          </Select>

          {esAmbienteActivo ? (
            <span className="text-xs font-medium text-estado-aceptado">
              ● Es el ambiente activo — acá se emiten las facturas
            </span>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleActivarAmbiente}
              disabled={isPendingActivar}
            >
              {isPendingActivar ? 'Activando...' : 'Activar este ambiente'}
            </Button>
          )}
        </div>
        <p className="text-xs text-grafito">
          El certificado y las credenciales de abajo son específicos del ambiente seleccionado.
        </p>
      </div>

      <div className="border-t border-arena pt-6">
        <p className="text-sm font-medium text-tinta mb-4">Certificado digital (.p12)</p>
        <Form {...formCert}>
          <form onSubmit={formCert.handleSubmit(handleSubmitCertificado)} className="space-y-4">
            {formCert.formState.errors.root && (
              <p className="text-sm font-medium text-destructive">
                {formCert.formState.errors.root.message}
              </p>
            )}

            {tieneCertificado && (
              <p className="text-sm text-estado-pendiente">
                Ya tiene un certificado cargado. Subir uno nuevo lo reemplazará.
              </p>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Archivo de certificado
              </label>
              <Input ref={fileRef} type="file" accept=".p12" className="cursor-pointer" />
              {fileError && (
                <p className="text-sm font-medium text-destructive">{fileError}</p>
              )}
            </div>

            <FormField
              control={formCert.control}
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

            <Button type="submit" disabled={isPendingCert}>
              {isPendingCert
                ? 'Cargando...'
                : tieneCertificado
                  ? 'Reemplazar certificado'
                  : 'Cargar certificado'}
            </Button>
          </form>
        </Form>
      </div>

      <div className="border-t border-arena pt-6">
        <p className="text-sm font-medium text-tinta mb-4">Credenciales ATV</p>
        <Form {...formCred}>
          <form onSubmit={formCred.handleSubmit(handleSubmitCredenciales)} className="space-y-4">
            {formCred.formState.errors.root && (
              <p className="text-sm font-medium text-destructive">
                {formCred.formState.errors.root.message}
              </p>
            )}

            {tieneCredenciales && (
              <p className="text-sm text-estado-pendiente">
                Ya tiene credenciales guardadas para este ambiente. Guardar de nuevo las reemplazará.
              </p>
            )}

            <FormField
              control={formCred.control}
              name="usuarioHacienda"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Usuario de Hacienda</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" placeholder="Usuario del ATV" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={formCred.control}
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

            <Button type="submit" disabled={isPendingCred}>
              {isPendingCred
                ? 'Configurando...'
                : tieneCredenciales
                  ? 'Reemplazar credenciales'
                  : 'Guardar credenciales'}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
