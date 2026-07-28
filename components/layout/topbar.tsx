'use client';
import { useState, useTransition } from 'react';
import { CaretDown, User, SignOut, Buildings } from '@phosphor-icons/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSesion } from '@/components/providers/sesion-provider';
import { accionCambiarTenant } from '@/app/(app)/actions/cambiar-tenant';
import { accionLogout } from '@/app/(app)/actions/logout';

export function Topbar() {
  const { perfil, empresas } = useSesion();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleCambiarTenant(empresaId: string) {
    startTransition(async () => {
      const err = await accionCambiarTenant(empresaId);
      if (err) setError(err.mensaje);
    });
  }

  function handleLogout() {
    startTransition(async () => {
      await accionLogout();
    });
  }

  return (
    <header className="h-14 border-b border-arena bg-lino flex items-center justify-between px-6">
      <div />
      <div className="flex items-center gap-3">
        {/* Selector de empresa */}
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex items-center gap-2 text-sm font-medium text-tinta hover:text-cosecha transition-colors"
            disabled={isPending}
          >
            <Buildings size={16} />
            <span className="max-w-[180px] truncate">
              {perfil.empresaActiva.nombreComercial ?? perfil.empresaActiva.razonSocial}
            </span>
            <CaretDown size={14} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[220px]">
            {empresas.map((e) => (
              <DropdownMenuItem
                key={e.empresaId}
                onSelect={() => handleCambiarTenant(e.empresaId)}
                className={e.empresaId === perfil.empresaActiva.empresaId ? 'text-cosecha font-medium' : ''}
              >
                {e.nombreComercial ?? e.razonSocial}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Menú de perfil */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 text-sm text-grafito hover:text-tinta transition-colors">
            <User size={16} />
            <span className="max-w-[140px] truncate">{perfil.nombre}</span>
            <CaretDown size={14} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <div className="px-3 py-2">
              <p className="text-sm font-medium text-tinta">{perfil.nombre}</p>
              <p className="text-xs text-grafito">{perfil.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleLogout} className="text-estado-rechazado focus:text-estado-rechazado">
              <SignOut size={16} className="mr-2" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {error && (
        <div className="absolute top-16 right-6 bg-estado-rechazado text-lino text-sm px-3 py-2 rounded-md">
          {error}
        </div>
      )}
    </header>
  );
}
