import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { listarFacturas, type FacturaResumen } from '@/lib/api/facturas';
import { TablaConPaginacion, type Columna } from '@/components/dominio/tabla-con-paginacion';
import { SelloEstado } from '@/components/dominio/sello-estado';
import { MontoDisplay } from '@/components/dominio/monto-display';
import { TIPO_COMPROBANTE_LABELS } from '@/lib/catalogos-hacienda';
import { FiltrosFactura } from './filtros';
import { Plus, Receipt, ArrowRight } from '@phosphor-icons/react/dist/ssr';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function sp(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

const COLUMNAS: Columna<FacturaResumen>[] = [
  { key: 'consecutivo', encabezado: 'N°' },
  {
    key: 'tipoComprobante',
    encabezado: 'Documento',
    render: (f) => (
      <span className="text-sm text-grafito">
        {TIPO_COMPROBANTE_LABELS[f.tipoComprobante] ?? f.tipoComprobante}
      </span>
    ),
  },
  { key: 'clienteNombre', encabezado: 'Cliente' },
  {
    key: 'total',
    encabezado: 'Total',
    render: (f) => <MontoDisplay monto={f.total} moneda={f.moneda} />,
  },
  {
    key: 'estado',
    encabezado: 'Estado',
    render: (f) => <SelloEstado estado={f.estado} />,
  },
  {
    key: 'fechaEmision',
    encabezado: 'Fecha',
    // El backend manda una fecha pura (LocalDate, "YYYY-MM-DD"), sin hora. Pasarla por
    // `new Date(...)` la interpreta como medianoche UTC y, al formatear sin `timeZone`
    // explícito, retrocede un día en cualquier zona detrás de UTC (Costa Rica, UTC-6) —
    // reformatear el string directamente evita ese salto de día.
    render: (f) => {
      if (!f.fechaEmision) return '—';
      const [anio, mes, dia] = f.fechaEmision.split('-');
      return `${dia}/${mes}/${anio}`;
    },
  },
  {
    key: 'acciones',
    encabezado: '',
    render: (f) => (
      <Button asChild variant="ghost" size="sm" className="ml-auto flex">
        <Link href={`/facturas/${f.id}`}>
          <ArrowRight size={16} />
        </Link>
      </Button>
    ),
  },
];

function tarjetaFactura(f: FacturaResumen) {
  return (
    <div className="rounded-lg border border-arena bg-lino p-4 flex items-start justify-between gap-3">
      <div className="min-w-0 space-y-0.5">
        <p className="font-mono text-base font-medium text-tinta truncate">{f.consecutivo}</p>
        <p className="text-xs text-grafito truncate">
          {TIPO_COMPROBANTE_LABELS[f.tipoComprobante] ?? f.tipoComprobante}
        </p>
        <p className="text-sm text-grafito truncate">{f.clienteNombre}</p>
        <p className="text-sm text-grafito">
          <MontoDisplay monto={f.total} moneda={f.moneda} />
          {' · '}
          {new Date(f.fechaEmision).toLocaleDateString('es-CR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })}
        </p>
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <SelloEstado estado={f.estado} />
        <Link href={`/facturas/${f.id}`} className="text-sm text-cosecha hover:underline">
          Ver detalle
        </Link>
      </div>
    </div>
  );
}

export default async function FacturasPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const cursorsParam = sp(params.cursors);
  const cursores = cursorsParam ? cursorsParam.split('.').filter(Boolean) : [];
  const currentCursor = cursores.at(-1);

  const estado = sp(params.estado);
  const tipoComprobante = sp(params.tipoComprobante);
  const desde = sp(params.desde);
  const hasta = sp(params.hasta);

  const datos = await listarFacturas({
    cursor: currentCursor,
    estado: estado || undefined,
    tipoComprobante: tipoComprobante || undefined,
    desde: desde || undefined,
    hasta: hasta || undefined,
  });

  const filtrosActivos: Record<string, string> = {};
  if (estado) filtrosActivos.estado = estado;
  if (tipoComprobante) filtrosActivos.tipoComprobante = tipoComprobante;
  if (desde) filtrosActivos.desde = desde;
  if (hasta) filtrosActivos.hasta = hasta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-tinta">Facturas</h1>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href="/facturas/tiquetes/nueva">
              <Receipt size={16} className="mr-1.5" />
              Nuevo tiquete
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/facturas/nueva">
              <Plus size={16} className="mr-1.5" />
              Nueva factura
            </Link>
          </Button>
        </div>
      </div>

      <FiltrosFactura estado={estado} tipoComprobante={tipoComprobante} desde={desde} hasta={hasta} />

      <TablaConPaginacion
        columnas={COLUMNAS}
        renderCard={tarjetaFactura}
        items={datos.items}
        cursores={cursores}
        nextCursor={datos.nextCursor}
        filtrosActivos={filtrosActivos}
        estadoVacio={{
          mensaje: 'Aún no tiene facturas emitidas',
          accion: { texto: 'Emitir la primera', href: '/facturas/nueva' },
        }}
      />
    </div>
  );
}
