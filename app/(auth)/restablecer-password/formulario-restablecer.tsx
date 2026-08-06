'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useActionState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { accionRestablecerPassword, type EstadoRestablecer } from './actions';

interface Props {
  token: string;
}

export function FormularioRestablecer({ token }: Props) {
  const [estado, formAction, isPending] = useActionState<EstadoRestablecer | null, FormData>(
    accionRestablecerPassword,
    null
  );

  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);

  if (estado?.exito) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-estado-aceptado">{estado.mensaje}</p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Ir a iniciar sesión</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      <div className="space-y-1">
        <Label htmlFor="nuevaPassword">Nueva contraseña</Label>
        <div className="relative">
          <Input
            id="nuevaPassword"
            name="nuevaPassword"
            type={mostrarPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setMostrarPassword(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-grafito hover:text-tinta"
            aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {mostrarPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {estado?.campo === 'nuevaPassword' && (
          <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label htmlFor="confirmarPassword">Confirmar nueva contraseña</Label>
        <div className="relative">
          <Input
            id="confirmarPassword"
            name="confirmarPassword"
            type={mostrarConfirmar ? 'text' : 'password'}
            autoComplete="new-password"
            required
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setMostrarConfirmar(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-grafito hover:text-tinta"
            aria-label={mostrarConfirmar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {mostrarConfirmar ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {estado?.campo === 'confirmarPassword' && (
          <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
        )}
      </div>

      {estado?.mensaje && estado.campo !== 'nuevaPassword' && estado.campo !== 'confirmarPassword' && (
        <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? 'Restableciendo...' : 'Restablecer contraseña'}
      </Button>
    </form>
  );
}
