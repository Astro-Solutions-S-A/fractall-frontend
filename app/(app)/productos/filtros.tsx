'use client';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface FiltrosProductoProps {
  activo?: string;
}

export function FiltrosProducto({ activo }: FiltrosProductoProps) {
  const router = useRouter();
  const pathname = usePathname();

  function actualizarFiltro(valor: string | null) {
    const params = new URLSearchParams();
    if (valor !== null) {
      params.set('activo', valor);
    }
    // Reset cursor when filter changes
    params.delete('cursors');
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={activo === undefined ? 'default' : 'outline'}
        size="sm"
        onClick={() => actualizarFiltro(null)}
      >
        Todos
      </Button>
      <Button
        variant={activo === 'true' ? 'default' : 'outline'}
        size="sm"
        onClick={() => actualizarFiltro('true')}
      >
        Activos
      </Button>
      <Button
        variant={activo === 'false' ? 'default' : 'outline'}
        size="sm"
        onClick={() => actualizarFiltro('false')}
      >
        Inactivos
      </Button>
    </div>
  );
}
