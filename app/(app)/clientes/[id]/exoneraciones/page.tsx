import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ConPermiso } from '@/components/con-permiso';
import { EstadoVacio } from '@/components/dominio/estado-vacio';
import { obtenerCliente, listarExoneraciones } from '@/lib/api/clientes';
import { formatearFechaCalendario } from '@/lib/fechas';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr';
import { FormularioExoneracion } from './formulario-exoneracion';
import { BotonDesactivar } from './boton-desactivar';
import { TIPOS_EXONERACION } from './formulario-exoneracion';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function sp(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

function labelTipoExoneracion(tipo: string): string {
  const found = TIPOS_EXONERACION.find((t) => t.value === tipo);
  if (!found) return tipo;
  return `${found.value} — ${found.label}${found.noAplica ? ' — (no aplica a FE)' : ''}`;
}

export default async function ExoneracionesPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp_ = await searchParams;
  const soloVigentesParam = sp(sp_.soloVigentes);
  const soloVigentes = soloVigentesParam === 'true';

  const [cliente, exoneraciones] = await Promise.all([
    obtenerCliente(id),
    listarExoneraciones(id, soloVigentes, true),
  ]);

  if (!cliente) {
    notFound();
  }

  const toggleVigentesHref = soloVigentes
    ? `/clientes/${id}/exoneraciones`
    : `/clientes/${id}/exoneraciones?soloVigentes=true`;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1 text-sm text-grafito hover:text-tinta mb-4"
        >
          <CaretLeft size={14} />
          Clientes
        </Link>
        <h1 className="font-display text-2xl font-semibold text-tinta">
          Exoneraciones de {cliente.nombre}
        </h1>
      </div>

      {/* Tab-like navigation */}
      <nav className="flex items-center gap-1 border-b border-arena pb-0">
        <Link
          href={`/clientes/${id}`}
          className="px-4 py-2 text-sm text-grafito hover:text-tinta"
        >
          Datos del cliente
        </Link>
        <span className="px-4 py-2 text-sm font-medium text-tinta border-b-2 border-tinta -mb-px">
          Exoneraciones
        </span>
      </nav>

      {/* Filter toggle */}
      <div className="flex items-center gap-3">
        <Link
          href={toggleVigentesHref}
          className={`text-sm px-3 py-1.5 rounded-md border transition-colors ${
            soloVigentes
              ? 'bg-tinta text-white border-tinta'
              : 'text-grafito border-arena hover:border-tinta hover:text-tinta'
          }`}
        >
          {soloVigentes ? 'Mostrando solo vigentes' : 'Solo vigentes'}
        </Link>
        {soloVigentes && (
          <Link
            href={`/clientes/${id}/exoneraciones`}
            className="text-sm text-grafito hover:text-tinta"
          >
            Ver todas
          </Link>
        )}
      </div>

      {/* Table or empty state */}
      {exoneraciones.length === 0 ? (
        <EstadoVacio mensaje="Sin exoneraciones registradas" />
      ) : (
        <div className="rounded-md border border-arena overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-lino hover:bg-lino">
                <TableHead className="text-grafito font-medium">Tipo documento</TableHead>
                <TableHead className="text-grafito font-medium">N.° documento</TableHead>
                <TableHead className="text-grafito font-medium">Porcentaje</TableHead>
                <TableHead className="text-grafito font-medium">Vencimiento</TableHead>
                <TableHead className="text-grafito font-medium">Activo</TableHead>
                <TableHead className="text-grafito font-medium">Vigente</TableHead>
                <TableHead className="text-grafito font-medium"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exoneraciones.map((ex) => (
                <TableRow key={ex.id} className="hover:bg-lino/50">
                  <TableCell className="text-sm max-w-[260px]">
                    {labelTipoExoneracion(ex.tipoDocumento)}
                  </TableCell>
                  <TableCell className="text-sm">{ex.numeroDocumento ?? '—'}</TableCell>
                  <TableCell className="text-sm">{ex.porcentajeExoneracion}%</TableCell>
                  <TableCell className="text-sm">{(ex.fechaVencimiento ? formatearFechaCalendario(ex.fechaVencimiento) : 'Sin vencimiento')}</TableCell>
                  <TableCell>
                    {ex.activo ? (
                      <Badge variant="default">Activo</Badge>
                    ) : (
                      <Badge variant="secondary">Inactivo</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {ex.vigente ? (
                      <Badge variant="default">Vigente</Badge>
                    ) : (
                      <Badge variant="secondary">No vigente</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {ex.activo && (
                      <ConPermiso codigo="cliente.editar">
                        <BotonDesactivar exoneracionId={ex.id} clienteId={id} />
                      </ConPermiso>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* New exoneración form */}
      <ConPermiso codigo="cliente.editar">
        <div className="border-t border-arena pt-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-tinta">Nueva exoneración</h2>
          <FormularioExoneracion clienteId={id} />
        </div>
      </ConPermiso>
    </div>
  );
}
