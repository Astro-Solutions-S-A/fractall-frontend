import Link from 'next/link';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr';
import { listarUnidadesMedida } from '@/lib/api/productos';
import { exigirPermiso } from '@/lib/api/permiso';
import { FormularioNuevo } from './formulario-nuevo';

export default async function NuevoProductoPage() {
  await exigirPermiso('producto.crear');
  const unidadesMedida = await listarUnidadesMedida();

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
        <h1 className="font-display text-2xl font-semibold text-tinta">Nuevo producto</h1>
      </div>

      <FormularioNuevo unidadesMedida={unidadesMedida} />
    </div>
  );
}
