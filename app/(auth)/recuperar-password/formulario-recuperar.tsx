'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { accionRecuperarPassword, type EstadoRecuperar } from './actions';

export function FormularioRecuperar() {
  const [estado, formAction, isPending] = useActionState<EstadoRecuperar | null, FormData>(
    accionRecuperarPassword,
    null
  );

  if (estado?.exito) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-estado-aceptado">{estado.mensaje}</p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Volver a iniciar sesión</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          required
          placeholder="tu@correo.com"
        />
        {estado?.campo === 'email' && (
          <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
        )}
      </div>

      {estado?.mensaje && estado.campo !== 'email' && (
        <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? 'Enviando...' : 'Enviar instrucciones'}
      </Button>

      <p className="text-center text-sm text-grafito">
        <Link href="/login" className="text-cosecha underline-offset-4 hover:underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </form>
  );
}
