import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { obtenerProducto, listarUnidadesMedida } from '@/lib/api/productos';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr';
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

      <div className="flex items-center gap-3 pt-2 border-t border-arena">
        <BotonAlternarActivo productoId={id} activoActual={producto.activo} />
      </div>

      <FormularioEditar
        productoId={id}
        defaultValues={defaultValues}
        cabysValidadoEn={producto.cabysValidadoEn}
        unidadesMedida={unidadesMedida}
      />
    </div>
  );
}
