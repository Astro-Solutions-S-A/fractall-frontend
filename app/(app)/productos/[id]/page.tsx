import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { obtenerProducto, listarUnidadesMedida } from '@/lib/api/productos';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr';
import { ConPermiso } from '@/components/con-permiso';
import { FormularioEditar } from './formulario-editar';
import { BotonAlternarActivo } from './boton-alternar-activo';
import type { ProductoFormValues } from '@/components/dominio/formulario-producto';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductoDetallePage({ params }: PageProps) {
  const { id } = await params;
  const [producto, unidadesMedida] = await Promise.all([
    obtenerProducto(id),
    listarUnidadesMedida(),
  ]);

  if (!producto) {
    notFound();
  }

  const defaultValues: Partial<ProductoFormValues> = {
    codigo: producto.codigo,
    descripcion: producto.descripcion,
    codigoCabys: producto.codigoCabys,
    // Populate label so BuscadorCabys shows current CABYS description on load
    descripcionCabys: producto.descripcionCabys ?? '',
    codigoUnidadFe: producto.codigoUnidadFe ?? '',
    precioVenta: producto.precioVenta,
    activo: producto.activo,
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <Link
          href="/productos"
          className="inline-flex items-center gap-1 text-sm text-grafito hover:text-tinta mb-4"
        >
          <CaretLeft size={14} />
          Productos
        </Link>

        <div className="flex items-start justify-between gap-4">
          <h1 className="font-display text-2xl font-semibold text-tinta">
            {producto.descripcion}
          </h1>
          {producto.activo ? (
            <Badge variant="default">Activo</Badge>
          ) : (
            <Badge variant="secondary">Inactivo</Badge>
          )}
        </div>
      </div>

      {/* Desactivar exige producto.desactivar; reactivar (activo=true) solo producto.editar */}
      <ConPermiso codigo={producto.activo ? 'producto.desactivar' : 'producto.editar'}>
        <div className="flex items-center gap-3 pt-2 border-t border-arena">
          <BotonAlternarActivo productoId={id} activoActual={producto.activo} />
        </div>
      </ConPermiso>

      <ConPermiso
        codigo="producto.editar"
        fallback={
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-grafito">Código</dt>
            <dd className="text-tinta">{producto.codigo}</dd>
            <dt className="text-grafito">CABYS</dt>
            <dd className="text-tinta">{producto.codigoCabys}</dd>
            <dd className="col-span-2 text-xs text-grafito pt-2">
              Solo lectura: su rol no permite editar productos.
            </dd>
          </dl>
        }
      >
        <FormularioEditar
          productoId={id}
          defaultValues={defaultValues}
          cabysValidadoEn={producto.cabysValidadoEn}
          unidadesMedida={unidadesMedida}
        />
      </ConPermiso>
    </div>
  );
}
