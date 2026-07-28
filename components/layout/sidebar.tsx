'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Receipt,
  Users,
  Package,
  Buildings,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/facturas', label: 'Facturas', Icon: Receipt },
  { href: '/clientes', label: 'Clientes', Icon: Users },
  { href: '/productos', label: 'Productos', Icon: Package },
  { href: '/empresa', label: 'Empresa', Icon: Buildings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 border-r border-arena bg-lino flex flex-col min-h-screen">
      <div className="px-4 py-5 border-b border-arena">
        <span className="font-display text-lg font-semibold text-tinta tracking-tight">
          FRACTALL
        </span>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const activo = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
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
    </aside>
  );
}
