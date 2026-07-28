'use client';
import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { accionVerificarMfa } from './actions';
import type { ErrorFormulario } from '@/app/(auth)/login/actions';

export default function MfaVerificarPage() {
  const [error, formAction, isPending] = useActionState<ErrorFormulario | null, FormData>(
    accionVerificarMfa,
    null
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-tinta">Verificación en dos pasos</h1>
        <p className="text-sm text-grafito">Ingresa el código de 6 dígitos de tu aplicación autenticadora.</p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="codigo">Código de verificación</Label>
          <Input
            id="codigo"
            name="codigo"
            type="text"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            autoComplete="one-time-code"
            placeholder="123456"
            className="font-mono text-center text-xl tracking-[0.3em]"
          />
          {error?.campo === 'codigo' && (
            <p className="text-sm text-estado-rechazado">{error.mensaje}</p>
          )}
        </div>

        {error && !error.campo && (
          <p className="text-sm text-estado-rechazado">{error.mensaje}</p>
        )}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? 'Verificando...' : 'Verificar'}
        </Button>
      </form>
    </div>
  );
}
