'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { accionConfirmarEnrolamiento, accionCancelarEnrolamiento } from './actions';
import type { ErrorFormulario } from '@/app/(auth)/login/actions';

export function FormularioConfirmarEnrolamiento() {
  const [error, formAction, isPending] = useActionState<ErrorFormulario | null, FormData>(
    accionConfirmarEnrolamiento,
    null
  );

  return (
    <div className="space-y-2">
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
          {isPending ? 'Confirmando...' : 'Confirmar'}
        </Button>
      </form>

      <form action={accionCancelarEnrolamiento}>
        <Button type="submit" variant="ghost" className="w-full">
          Cancelar
        </Button>
      </form>
    </div>
  );
}
