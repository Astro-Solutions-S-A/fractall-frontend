import Link from 'next/link';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { EstadoVacio } from '@/components/dominio/estado-vacio';
import { CaretLeft, CaretRight } from '@phosphor-icons/react/dist/ssr';

export interface Columna<T> {
  key: string;
  encabezado: string;
  render?: (item: T) => React.ReactNode;
}

interface TablaConPaginacionProps<T> {
  columnas: Columna<T>[];
  // Tarjeta usada por debajo de `md` en vez de la tabla — ver sección 5.1 de
  // docs/frontend-disenno.md. Prioriza los mismos datos que fractall-flet
  // muestra en sus listados (100% tarjetas, sin tabla).
  renderCard: (item: T) => React.ReactNode;
  items: T[];
  cursores: string[];
  nextCursor: string | null;
  filtrosActivos?: Record<string, string>;
  estadoVacio: {
    mensaje: string;
    accion?: { texto: string; href: string };
    permisoAccion?: string;
  };
}

function construirUrl(cursores: string[], filtros: Record<string, string> = {}): string {
  const params = new URLSearchParams(filtros);
  if (cursores.length > 0) {
    params.set('cursors', cursores.join('.'));
  } else {
    params.delete('cursors');
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '?';
}

export function TablaConPaginacion<T extends { id?: string }>({
  columnas,
  renderCard,
  items,
  cursores,
  nextCursor,
  filtrosActivos = {},
  estadoVacio,
}: TablaConPaginacionProps<T>) {
  const hasPrev = cursores.length > 0;
  const prevUrl = hasPrev ? construirUrl(cursores.slice(0, -1), filtrosActivos) : null;
  const nextUrl = nextCursor ? construirUrl([...cursores, nextCursor], filtrosActivos) : null;

  if (items.length === 0) {
    return <EstadoVacio {...estadoVacio} />;
  }

  return (
    <div className="space-y-4">
      <div className="hidden md:block rounded-md border border-arena overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-lino hover:bg-lino">
              {columnas.map((col) => (
                <TableHead key={col.key} className="text-grafito font-medium">
                  {col.encabezado}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, idx) => (
              <TableRow key={(item as Record<string, unknown>).id as string ?? idx} className="hover:bg-lino/50">
                {columnas.map((col) => (
                  <TableCell key={col.key}>
                    {col.render
                      ? col.render(item)
                      : String((item as Record<string, unknown>)[col.key] ?? '')}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden space-y-3">
        {items.map((item, idx) => (
          <div key={(item as Record<string, unknown>).id as string ?? idx}>
            {renderCard(item)}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-2">
        {prevUrl ? (
          <Button asChild variant="outline" size="sm">
            <Link href={prevUrl}>
              <CaretLeft size={14} className="mr-1" />
              Anterior
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            <CaretLeft size={14} className="mr-1" />
            Anterior
          </Button>
        )}

        {nextUrl ? (
          <Button asChild variant="outline" size="sm">
            <Link href={nextUrl}>
              Siguiente
              <CaretRight size={14} className="ml-1" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Siguiente
            <CaretRight size={14} className="ml-1" />
          </Button>
        )}
      </div>
    </div>
  );
}
