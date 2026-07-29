'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { accionRegistro, type EstadoRegistro } from './actions';

export default function RegistroPage() {
  const [estado, formAction, isPending] = useActionState<EstadoRegistro | null, FormData>(
    accionRegistro,
    null
  );

  if (estado?.exito) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="font-display text-2xl font-semibold text-tinta">¡Cuenta creada!</h1>
        <p className="text-sm text-grafito">
          Revisá tu correo electrónico para confirmar tu cuenta antes de iniciar sesión.
        </p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Ir a iniciar sesión</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-tinta">Crear cuenta</h1>
        <p className="text-sm text-grafito">Completá los datos para registrarte en FRACTALL.</p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="nombre">Nombre completo</Label>
          <Input id="nombre" name="nombre" type="text" autoComplete="name" required />
          {estado?.campo === 'nombre' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
          {estado?.campo === 'email' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
          {estado?.campo === 'password' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="razonSocial">Razón social</Label>
          <Input id="razonSocial" name="razonSocial" type="text" required />
          {estado?.campo === 'razonSocial' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        {estado?.mensaje && !estado.campo && (
          <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
        )}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? 'Creando cuenta...' : 'Crear cuenta'}
        </Button>
      </form>

      <p className="text-center text-sm text-grafito">
        ¿Ya tenés cuenta?{' '}
        <Link href="/login" className="text-cosecha underline-offset-4 hover:underline">
          Iniciá sesión
        </Link>
      </p>
    </div>
  );
}
