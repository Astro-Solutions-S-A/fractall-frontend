import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CaretLeft, Warning } from '@phosphor-icons/react/dist/ssr';

import { exigirPermiso } from '@/lib/api/permiso';
import { obtenerFactura } from '@/lib/api/facturas';
import { construirEstadoInicial, type LineaNcSeleccionable } from './reducer';
import { NotaCreditoWizardShell } from './_components/wizard-shell';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function NuevaNotaCreditoPage({ params }: PageProps) {
  await exigirPermiso('factura.anular');
  const { id } = await params;
  const factura = await obtenerFactura(id);

  if (!factura) {
    notFound();
  }

  const elegible = factura.estado === 'ACEPTADO' && factura.tipoComprobante === '01';

  if (!elegible) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href={`/facturas/${id}`}
          className="inline-flex items-center gap-1 text-sm text-grafito hover:text-tinta"
        >
          <CaretLeft size={14} />
          Factura
        </Link>

        <div className="rounded-md border border-estado-rechazado/30 bg-estado-rechazado/5 p-4 space-y-1">
          <div className="flex items-center gap-2">
            <Warning size={16} className="text-estado-rechazado shrink-0" weight="fill" />
            <p className="text-sm font-medium text-estado-rechazado">
              No se puede emitir una nota de crédito sobre esta factura
            </p>
          </div>
          <p className="text-sm text-tinta ml-6">
            Solo se puede emitir una nota de crédito sobre una factura electrónica (tipo 01) que
            esté en estado ACEPTADO.
          </p>
        </div>
      </div>
    );
  }

  const lineasOrigen: Omit<LineaNcSeleccionable, 'seleccionada' | 'cantidadAcreditar'>[] =
    factura.lineas.map((linea) => ({
      lineaFacturaOrigenId: linea.id,
      numeroLinea: linea.numeroLinea,
      codigoCabysAplicado: linea.codigoCabysAplicado,
      unidadMedidaComercial: linea.unidadMedidaComercial,
      cantidadOrigen: linea.cantidad,
      precioUnitario: linea.precioUnitario,
      subtotalOrigen: linea.subtotal,
      porcentajeImpuestoAplicado: linea.porcentajeImpuestoAplicado,
    }));

  const estadoInicial = construirEstadoInicial({
    facturaOrigenId: factura.id,
    facturaOrigenConsecutivo: factura.consecutivo,
    clienteNombre: factura.clienteNombre,
    // Gap de backend: FacturaResponse no incluye moneda. Usar CRC por defecto,
    // igual que el workaround en app/(app)/facturas/[id]/page.tsx.
    moneda: 'CRC',
    lineasOrigen,
  });

  return <NotaCreditoWizardShell estadoInicial={estadoInicial} />;
}
