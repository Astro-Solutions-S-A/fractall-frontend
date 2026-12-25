import Link from 'next/link';
import { ConPermiso } from '@/components/con-permiso';
import { Button } from '@/components/ui/button';
import { listarClientes, type ClienteResponse } from '@/lib/api/clientes';
import { TablaConPaginacion, type Columna } from '@/components/dominio/tabla-con-paginacion';
import { FiltrosCliente } from './filtros';
import { Plus, ArrowRight } from '@phosphor-icons/react/dist/ssr';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function sp(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

function labelTipo(tipo: string): string {
  switch (tipo) {
    case '01': return 'Física';
    case '02': return 'Jurídica';
    case '03': return 'DIMEX';
    case '04': return 'NITE';
    default: return tipo;
  }
}

const COLUMNAS: Columna<ClienteResponse>[] = [
  { key: 'nombre', encabezado: 'Nombre' },
  {
    key: 'identificacion',
    encabezado: 'Identificación',
    render: (c) => `${labelTipo(c.tipoIdentificacion)} · ${c.numeroIdentificacion}`,
  },
  { key: 'telefono', encabezado: 'Teléfono' },
  { key: 'email', encabezado: 'Email' },
  {
    key: 'acciones',
    encabezado: '',
    render: (c) => (
      <Link
        href={`/clientes/${c.id}`}
        className="inline-flex items-center gap-1 text-sm text-azul hover:text-azul/80 font-medium whitespace-nowrap"
      >
        Ver detalle
        <ArrowRight size={14} />
      </Link>
    ),
  },
];

function tarjetaCliente(c: ClienteResponse) {
  return (
    <div className="rounded-lg border border-arena bg-lino p-4 space-y-1">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-tinta truncate">{c.nombre}</p>
        <Link
          href={`/clientes/${c.id}`}
          className="inline-flex items-center gap-1 text-sm text-cosecha hover:underline shrink-0"
        >
          Ver detalle
          <ArrowRight size={14} />
        </Link>
      </div>
      <p className="text-sm text-grafito">
        {labelTipo(c.tipoIdentificacion)} · {c.numeroIdentificacion}
      </p>
      {(c.telefono || c.email) && (
        <p className="text-sm text-grafito truncate">
          {[c.telefono, c.email].filter(Boolean).join(' · ')}
        </p>
      )}
    </div>
  );
}

export default async function ClientesPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const cursorsParam = sp(params.cursors);
  const cursores = cursorsParam ? cursorsParam.split('.').filter(Boolean) : [];
  const currentCursor = cursores.at(-1);

  const q = sp(params.q);

  const filtrosActivos: Record<string, string> = {};
  if (q) filtrosActivos.q = q;

  const datos = await listarClientes(q, currentCursor);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-tinta">Clientes</h1>
        <ConPermiso codigo="cliente.crear">
          <Button asChild size="sm">
            <Link href="/clientes/nuevo">
              <Plus size={16} className="mr-1.5" />
              Nuevo cliente
            </Link>
          </Button>
        </ConPermiso>
      </div>

      <FiltrosCliente q={q} />

      <TablaConPaginacion
        columnas={COLUMNAS}
        renderCard={tarjetaCliente}
        items={datos.items}
        cursores={cursores}
        nextCursor={datos.nextCursor}
        filtrosActivos={filtrosActivos}
        estadoVacio={{
          mensaje: 'Aún no tiene clientes registrados',
          accion: { texto: 'Agregar el primero', href: '/clientes/nuevo' },
          permisoAccion: 'cliente.crear',
        }}
      />
    </div>
  );
}
