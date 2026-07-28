import { notFound } from 'next/navigation';
import Link from 'next/link';
import { obtenerCliente } from '@/lib/api/clientes';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr';
import { FormularioEditar } from './formulario-editar';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ClienteDetallePage({ params }: PageProps) {
  const { id } = await params;
  const cliente = await obtenerCliente(id);

  if (!cliente) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1 text-sm text-grafito hover:text-tinta mb-4"
        >
          <CaretLeft size={14} />
          Clientes
        </Link>
        <h1 className="font-display text-2xl font-semibold text-tinta">{cliente.nombre}</h1>
      </div>

      {/* Tab-like navigation */}
      <nav className="flex items-center gap-1 border-b border-arena pb-0">
        <span className="px-4 py-2 text-sm font-medium text-tinta border-b-2 border-tinta -mb-px">
          Datos del cliente
        </span>
        <Link
          href={`/clientes/${id}/exoneraciones`}
          className="px-4 py-2 text-sm text-grafito hover:text-tinta"
        >
          Exoneraciones
        </Link>
      </nav>

      <FormularioEditar cliente={cliente} />
    </div>
  );
}
