'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { accionLogin, type ErrorFormulario } from './actions';

export default function LoginPage() {
  const [error, formAction, isPending] = useActionState<ErrorFormulario | null, FormData>(
    accionLogin,
    null
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-tinta">Iniciar sesión</h1>
        <p className="text-sm text-grafito">Ingresa tus credenciales para continuar.</p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <p className="text-sm text-estado-rechazado">
            {error.mensaje}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? 'Ingresando...' : 'Ingresar'}
        </Button>
      </form>

      <p className="text-center text-sm text-grafito">
        <Link
          href="/recuperar-password"
          className="text-cosecha underline-offset-4 hover:underline"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </p>

      <p className="text-center text-sm text-grafito">
        ¿No tenés cuenta?{' '}
        <Link href="/registro" className="text-cosecha underline-offset-4 hover:underline">
          Registrate
        </Link>
      </p>
    </div>
  );
}
