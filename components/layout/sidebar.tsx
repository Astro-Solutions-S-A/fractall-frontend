'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  Receipt,
  Users,
  Package,
  Buildings,
  CaretUpDown,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useSesion } from '@/components/providers/sesion-provider';
import { accionCambiarTenant } from '@/app/(app)/actions/cambiar-tenant';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const NAV_ITEMS = [
  { href: '/facturas', label: 'Facturas', Icon: Receipt, permiso: 'factura.ver' },
  { href: '/clientes', label: 'Clientes', Icon: Users, permiso: 'cliente.ver' },
  { href: '/productos', label: 'Productos', Icon: Package, permiso: 'producto.ver' },
  { href: '/empresa', label: 'Empresa', Icon: Buildings, permiso: 'empresa.ver_configuracion' },
  // Reportes (reporte.ver) y Usuarios (usuario.ver) no tienen pantallas en la web todavía.
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { perfil } = useSesion();
  // Solo cosmético (ADR-067): el backend es quien autoriza.
  const items = NAV_ITEMS.filter((i) => perfil.permisos.includes(i.permiso));

  return (
    <nav className="px-2 py-4 space-y-1">
      {items.map(({ href, label, Icon }) => {
        const activo = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              activo
                ? 'bg-cosecha/10 text-cosecha'
                : 'text-grafito hover:bg-arena/50 hover:text-tinta'
            )}
          >
            <Icon size={18} weight={activo ? 'fill' : 'regular'} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

// Selector de empresa activa, pineado al final del sidebar (y del drawer en
// celular) en vez de vivir en el topbar — con varias empresas listadas, el
// nombre completo compite por espacio con el menú de perfil ahí arriba.
export function SidebarEmpresaSelector({ onNavigate }: { onNavigate?: () => void }) {
  const { perfil, empresas } = useSesion();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleCambiarTenant(empresaId: string) {
    if (empresaId === perfil.empresaActiva.empresaId) return;
    onNavigate?.();
    startTransition(async () => {
      const err = await accionCambiarTenant(empresaId);
      if (err) setError(err.mensaje);
    });
  }

  return (
    <div className="px-2 py-3 border-t border-arena">
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm font-medium text-tinta hover:bg-arena/50 transition-colors disabled:opacity-60"
          disabled={isPending}
        >
          <Buildings size={18} className="shrink-0 text-grafito" />
          <span className="flex-1 truncate text-left">
            {perfil.empresaActiva.nombreComercial ?? perfil.empresaActiva.razonSocial}
          </span>
          <CaretUpDown size={16} className="shrink-0 text-grafito" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-[220px]">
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
      {error && <p className="px-3 pt-1 text-xs text-estado-rechazado">{error}</p>}
    </div>
  );
}

// Sidebar fijo — visible desde el punto de quiebre `md` (768px) en adelante.
// Por debajo de eso lo reemplaza el drawer móvil abierto desde el botón
// hamburguesa del Topbar (ver components/layout/mobile-sidebar.tsx).
export function Sidebar() {
  return (
    <aside className="hidden md:flex w-56 shrink-0 border-r border-arena bg-lino flex-col sticky top-0 h-screen overflow-y-auto">
      <div className="px-4 py-5 border-b border-arena">
        <span className="font-display text-lg font-semibold text-tinta tracking-tight">
          FRACTALL
        </span>
      </div>
      <SidebarNav />
      <SidebarEmpresaSelector />
    </aside>
  );
}
