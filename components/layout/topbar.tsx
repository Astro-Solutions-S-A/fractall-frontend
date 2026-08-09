'use client';
import { useState, useTransition } from 'react';
import { CaretDown, List, SignOut, User } from '@phosphor-icons/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSesion } from '@/components/providers/sesion-provider';
import { accionLogout } from '@/app/(app)/actions/logout';
import { MobileSidebar } from '@/components/layout/mobile-sidebar';

export function Topbar() {
  const { perfil } = useSesion();
  const [isPending, startTransition] = useTransition();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  function handleLogout() {
    startTransition(async () => {
      await accionLogout();
    });
  }

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-arena bg-lino flex items-center justify-between px-4 md:px-6">
      <button
        type="button"
        aria-label="Abrir menú"
        onClick={() => setMenuMovilAbierto(true)}
        className="md:hidden p-2 -ml-2 rounded-md text-grafito hover:bg-arena/50 hover:text-tinta transition-colors"
      >
        <List size={20} />
      </button>
      <MobileSidebar open={menuMovilAbierto} onOpenChange={setMenuMovilAbierto} />

      {/* En celular el sidebar se reemplaza por el botón hamburguesa de
          arriba, que ya ocupa espacio en el topbar — mostrar además el
          nombre completo del usuario lo hace ver amontonado en una pantalla
          angosta, así que por debajo de `md` el menú de perfil se reduce a
          solo su ícono. */}
      <DropdownMenu>
        <DropdownMenuTrigger
          title={perfil.nombre}
          className="flex items-center gap-2 text-sm text-grafito hover:text-tinta transition-colors disabled:opacity-60"
          disabled={isPending}
        >
          <User size={16} />
          <span className="hidden md:inline max-w-[140px] truncate">{perfil.nombre}</span>
          <CaretDown size={14} className="hidden md:inline" />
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
    </header>
  );
}
