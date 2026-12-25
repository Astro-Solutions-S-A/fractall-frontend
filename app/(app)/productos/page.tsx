import Link from 'next/link';
import { ConPermiso } from '@/components/con-permiso';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { listarProductos, type ProductoResponse } from '@/lib/api/productos';
import { TablaConPaginacion, type Columna } from '@/components/dominio/tabla-con-paginacion';
import { MontoDisplay } from '@/components/dominio/monto-display';
import { FiltrosProducto } from './filtros';
import { Plus, ArrowRight } from '@phosphor-icons/react/dist/ssr';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function sp(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

const COLUMNAS: Columna<ProductoResponse>[] = [
  { key: 'codigo', encabezado: 'Código' },
  { key: 'descripcion', encabezado: 'Descripción' },
  { key: 'codigoCabys', encabezado: 'CABYS' },
  {
    key: 'precioVenta',
    encabezado: 'Precio',
    render: (p) => <MontoDisplay monto={p.precioVenta} moneda="CRC" />,
  },
  {
    key: 'porcentajeImpuesto',
    encabezado: 'IVA',
    render: (p) => `${p.porcentajeImpuesto}%`,
  },
  {
    key: 'activo',
    encabezado: 'Estado',
    render: (p) =>
      p.activo ? (
        <Badge variant="default">Activo</Badge>
      ) : (
        <Badge variant="secondary">Inactivo</Badge>
      ),
  },
  {
    key: 'acciones',
    encabezado: '',
    render: (p) => (
      <Link
        href={`/productos/${p.id}`}
        className="inline-flex items-center gap-1 text-sm text-azul hover:text-azul/80 font-medium whitespace-nowrap"
      >
        Ver detalle
        <ArrowRight size={14} />
      </Link>
    ),
  },
];

function tarjetaProducto(p: ProductoResponse) {
  return (
    <div className="rounded-lg border border-arena bg-lino p-4 flex items-start justify-between gap-3">
      <div className="min-w-0 space-y-0.5">
        <p className="font-medium text-tinta truncate">{p.descripcion}</p>
        <p className="text-sm text-grafito font-mono">
          {p.codigo} · CABYS {p.codigoCabys}
        </p>
        <p className="text-sm text-grafito">
          <MontoDisplay monto={p.precioVenta} moneda="CRC" /> · IVA {p.porcentajeImpuesto}%
        </p>
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        {p.activo ? (
          <Badge variant="default">Activo</Badge>
        ) : (
          <Badge variant="secondary">Inactivo</Badge>
        )}
        <Link href={`/productos/${p.id}`} className="text-sm text-cosecha hover:underline">
          Ver detalle
        </Link>
      </div>
    </div>
  );
}

export default async function ProductosPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const cursorsParam = sp(params.cursors);
  const cursores = cursorsParam ? cursorsParam.split('.').filter(Boolean) : [];
  const currentCursor = cursores.at(-1);

  const activoParam = sp(params.activo);
  const activo =
    activoParam === 'true' ? true : activoParam === 'false' ? false : undefined;

  const filtrosActivos: Record<string, string> = {};
  if (activoParam) filtrosActivos.activo = activoParam;

  const datos = await listarProductos({
    cursor: currentCursor,
    activo,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-tinta">Productos</h1>
        <ConPermiso codigo="producto.crear">
          <Button asChild size="sm">
            <Link href="/productos/nuevo">
              <Plus size={16} className="mr-1.5" />
              Nuevo producto
            </Link>
          </Button>
        </ConPermiso>
      </div>

      <FiltrosProducto activo={activoParam} />

      <TablaConPaginacion
        columnas={COLUMNAS}
        renderCard={tarjetaProducto}
        items={datos.items}
        cursores={cursores}
        nextCursor={datos.nextCursor}
        filtrosActivos={filtrosActivos}
        estadoVacio={{
          mensaje: 'Aún no tiene productos registrados',
          accion: { texto: 'Agregar el primero', href: '/productos/nuevo' },
          permisoAccion: 'producto.crear',
        }}
      />
    </div>
  );
}
