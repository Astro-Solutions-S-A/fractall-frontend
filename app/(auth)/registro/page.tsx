'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useActionState } from 'react';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { accionRegistro, type EstadoRegistro } from './actions';

const REGLAS_PASSWORD = [
  { label: 'Mínimo 8 caracteres', test: (p: string) => p.length >= 8 },
  { label: 'Una mayúscula', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Un número', test: (p: string) => /[0-9]/.test(p) },
  {
    label: 'Un carácter especial (ej: ! @ # $ % & * - _ .)',
    test: (p: string) => /[^a-zA-Z0-9]/.test(p),
  },
];

export default function RegistroPage() {
  const [estado, formAction, isPending] = useActionState<EstadoRegistro | null, FormData>(
    accionRegistro,
    null
  );

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);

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
          <Label htmlFor="razonSocial">Razón social</Label>
          <Input
            id="razonSocial"
            name="razonSocial"
            type="text"
            required
            value={razonSocial}
            onChange={e => setRazonSocial(e.target.value)}
          />
          {estado?.campo === 'razonSocial' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="nombre">Nombre completo</Label>
          <Input
            id="nombre"
            name="nombre"
            type="text"
            autoComplete="name"
            required
            value={nombre}
            onChange={e => setNombre(e.target.value)}
          />
          {estado?.campo === 'nombre' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          {estado?.campo === 'email' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="password">Contraseña</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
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

          {password.length > 0 && (
            <ul className="mt-2 space-y-1">
              {REGLAS_PASSWORD.map(({ label, test }) => {
                const cumple = test(password);
                return (
                  <li
                    key={label}
                    className={`flex items-center gap-1.5 text-xs ${
                      cumple ? 'text-estado-aceptado' : 'text-grafito'
                    }`}
                  >
                    {cumple ? <Check size={12} /> : <X size={12} />}
                    {label}
                  </li>
                );
              })}
            </ul>
          )}

          {estado?.campo === 'password' && (
            <p className="text-sm text-estado-rechazado">{estado.mensaje}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="confirmarPassword">Confirmar contraseña</Label>
          <div className="relative">
            <Input
              id="confirmarPassword"
              name="confirmarPassword"
              type={mostrarConfirmar ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmarPassword}
              onChange={e => setConfirmarPassword(e.target.value)}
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

        <label htmlFor="activarMfa" className="flex items-start gap-2 cursor-pointer">
          <input
            id="activarMfa"
            name="activarMfa"
            type="checkbox"
            className="mt-0.5 accent-cosecha"
          />
          <span className="text-sm text-grafito">
            Activar verificación en dos pasos (MFA) para mi cuenta
          </span>
        </label>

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
