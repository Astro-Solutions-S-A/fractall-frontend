import { notFound } from 'next/navigation';
import Link from 'next/link';
import { obtenerFactura } from '@/lib/api/facturas';
import { formatearInstante } from '@/lib/fechas';
import { SelloEstado } from '@/components/dominio/sello-estado';
import { MontoDisplay } from '@/components/dominio/monto-display';
import { BotonDescarga } from '@/components/dominio/boton-descarga';
import { BotonCopiar } from '@/components/dominio/boton-copiar';
import { ConPermiso } from '@/components/con-permiso';
import { Button } from '@/components/ui/button';
import { BotonReenvio } from './boton-reenvio';
import { PollEstadoFactura } from './poll-estado-factura';
import { TIPO_COMPROBANTE_LABELS, TIPO_MEDIO_PAGO_LABELS } from '@/lib/catalogos-hacienda';
import { CaretLeft, Clock, NotePencil, Receipt, Warning, XCircle } from '@phosphor-icons/react/dist/ssr';
import { describirEstadoHacienda, TEXTO_APOYO, type TonoEstado } from '@/lib/estado-hacienda';

// Tonos -> paleta de estados fiscales ADR-031. El título va en tinta (contraste AA);
// el color vive en borde, fondo suave e icono (icono + texto en todo estado).
const ESTILO_TONO: Record<TonoEstado, { contenedor: string; icono: string; Icono: typeof Clock } | null> = {
  ninguno: null,
  info: {
    contenedor: 'border-estado-pendiente/30 bg-estado-pendiente/5',
    icono: 'text-estado-pendiente',
    Icono: Clock,
  },
  advertencia: {
    contenedor: 'border-estado-errorComunicacion/30 bg-estado-errorComunicacion/5',
    icono: 'text-estado-errorComunicacion',
    Icono: Warning,
  },
  error: {
    contenedor: 'border-estado-rechazado/30 bg-estado-rechazado/5',
    icono: 'text-estado-rechazado',
    Icono: XCircle,
  },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function FacturaDetallePage({ params }: PageProps) {
  const { id } = await params;
  const factura = await obtenerFactura(id);

  if (!factura) {
    notFound();
  }

  const presentacion = describirEstadoHacienda(
    factura.estado,
    factura.ultimoResultadoConsulta,
    factura.intentosEnvio,
    factura.reenviable === true,
  );
  const textoApoyo = TEXTO_APOYO[presentacion.accion];
  const estiloTono = ESTILO_TONO[presentacion.tono];

  // Visibility is decided by the backend (ADR-055/ADR-056); do not replicate the rule here.
  const puedeReenviar = factura.reenviable === true;

  const puedeEmitirNotaCreditoODebito =
    factura.estado === 'ACEPTADO' && factura.tipoComprobante === '01';

  // Gap de backend: FacturaResponse no incluye moneda. Usar CRC por defecto.
  // TODO: eliminar este workaround cuando el backend lo exponga.
  const moneda = 'CRC' as const;

  return (
    <div className="space-y-6 max-w-4xl">
      <PollEstadoFactura facturaId={id} estadoInicial={factura.estado} />

      {/* Encabezado */}
      <div>
        <Link
          href="/facturas"
          className="inline-flex items-center gap-1 text-sm text-grafito hover:text-tinta mb-4"
        >
          <CaretLeft size={14} />
          Facturas
        </Link>

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-grafito uppercase tracking-wide mb-1">
              {TIPO_COMPROBANTE_LABELS[factura.tipoComprobante] ?? factura.tipoComprobante}
            </p>
            <h1 className="font-display text-lg md:text-2xl font-semibold text-tinta font-mono break-all">
              {factura.consecutivo}
            </h1>
            <p className="text-grafito mt-0.5">{factura.clienteNombre}</p>
          </div>
          <div className="shrink-0">
            <SelloEstado estado={factura.estado} />
          </div>
        </div>
      </div>

      {/* Bloque de estado ante Hacienda (ADR-066) */}
      {estiloTono && presentacion.titulo && (
        <div className={`rounded-md border p-4 space-y-1 ${estiloTono.contenedor}`}>
          <div className="flex items-center gap-2">
            <estiloTono.Icono size={16} className={`${estiloTono.icono} shrink-0`} weight="fill" />
            <p className="text-sm font-medium text-tinta">{presentacion.titulo}</p>
          </div>
          {presentacion.detalle && factura.codigoRespuesta && (
            <p className="text-xs text-grafito ml-6">
              Código: <span className="font-mono">{factura.codigoRespuesta}</span>
            </p>
          )}
          {presentacion.detalle && factura.mensajeRespuesta && (
            <p className="text-sm text-tinta ml-6">{factura.mensajeRespuesta}</p>
          )}
          {textoApoyo && (presentacion.accion !== 'reenviar' || puedeReenviar) && (
            <p className="text-xs text-grafito ml-6 mt-1">
              {presentacion.accion === 'revisar_configuracion_y_reenviar' ? (
                <ConPermiso codigo="empresa.gestionar_certificado" fallback={textoApoyo}>
                  <Link href="/empresa" className="underline hover:text-tinta">
                    {textoApoyo}
                  </Link>
                </ConPermiso>
              ) : (
                textoApoyo
              )}
            </p>
          )}
        </div>
      )}

      {/* Dos columnas: metadatos + totales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Metadatos */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-tinta border-b border-arena pb-1">Información</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-grafito">Clave numérica</dt>
              <dd className="font-mono text-xs text-tinta text-right break-all max-w-[200px]">
                {factura.claveNumerica}
                <BotonCopiar texto={factura.claveNumerica} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-grafito">Ambiente</dt>
              <dd className="text-tinta">{factura.ambienteHacienda}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-grafito">Emitida</dt>
              <dd className="text-tinta">{formatearInstante(factura.fechaEmision)}</dd>
            </div>
            {factura.fechaRespuesta && (
              <div className="flex justify-between">
                <dt className="text-grafito">Respondida</dt>
                <dd className="text-tinta">{formatearInstante(factura.fechaRespuesta)}</dd>
              </div>
            )}
            {factura.intentosEnvio != null && (
              <div className="flex justify-between">
                <dt className="text-grafito">Intentos de envío</dt>
                <dd className="font-mono text-tinta">{factura.intentosEnvio}</dd>
              </div>
            )}
            {factura.facturaReferenciaId && (
              <div className="flex justify-between">
                <dt className="text-grafito">Corrige a</dt>
                <dd>
                  <Link
                    href={`/facturas/${factura.facturaReferenciaId}`}
                    className="text-cosecha hover:underline"
                  >
                    Ver factura origen →
                  </Link>
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Totales */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-tinta border-b border-arena pb-1">Totales</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-grafito">Subtotal</dt>
              <dd><MontoDisplay monto={factura.subtotal} moneda={moneda} /></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-grafito">IVA</dt>
              <dd><MontoDisplay monto={factura.totalImpuesto} moneda={moneda} /></dd>
            </div>
            {factura.totalIvaDevuelto != null && factura.totalIvaDevuelto !== 0 && (
              <div className="flex justify-between">
                <dt className="text-grafito">IVA devuelto (exoneración)</dt>
                <dd><MontoDisplay monto={factura.totalIvaDevuelto} moneda={moneda} /></dd>
              </div>
            )}
            <div className="flex justify-between border-t border-arena pt-2 font-medium">
              <dt className="text-tinta">Total</dt>
              <dd><MontoDisplay monto={factura.total} moneda={moneda} /></dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Líneas de detalle */}
      {factura.lineas.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-tinta border-b border-arena pb-1">Líneas</h2>

          {/* Móvil: tarjetas apiladas, igual criterio que fractall-flet
              (facturas/detalle.py) — la tabla de 6 columnas no reflowea
              bien por debajo de md. */}
          <div className="md:hidden space-y-2">
            {factura.lineas.map((linea) => (
              <div key={linea.id} className="rounded-md border border-arena p-3 space-y-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-grafito truncate">
                    #{linea.numeroLinea} · CABYS{' '}
                    <span className="font-mono text-xs">{linea.codigoCabysAplicado}</span>
                  </span>
                  {linea.exoneracionId && (
                    <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 text-xs rounded bg-musgo/10 text-musgo border border-musgo/20">
                      Exonerada
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-grafito font-mono text-xs">
                    {linea.cantidad} {linea.unidadMedidaComercial ?? ''} ×{' '}
                    <MontoDisplay monto={linea.precioUnitario} moneda={moneda} /> (
                    {linea.porcentajeImpuestoAplicado}%)
                  </span>
                  <MontoDisplay monto={linea.subtotal} moneda={moneda} />
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block rounded-md border border-arena overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-lino border-b border-arena">
                  <th className="px-3 py-2 text-left text-xs text-grafito font-medium">#</th>
                  <th className="px-3 py-2 text-left text-xs text-grafito font-medium">CABYS</th>
                  <th className="px-3 py-2 text-right text-xs text-grafito font-medium">Cantidad</th>
                  <th className="px-3 py-2 text-right text-xs text-grafito font-medium">P. Unitario</th>
                  <th className="px-3 py-2 text-right text-xs text-grafito font-medium">Imp.%</th>
                  <th className="px-3 py-2 text-right text-xs text-grafito font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {factura.lineas.map((linea) => (
                  <tr key={linea.id} className="border-b border-arena last:border-0 hover:bg-lino/50">
                    <td className="px-3 py-2 font-mono text-xs text-grafito">{linea.numeroLinea}</td>
                    <td className="px-3 py-2">
                      <span className="font-mono text-xs">{linea.codigoCabysAplicado}</span>
                      {linea.exoneracionId && (
                        <span className="ml-2 inline-flex items-center px-1.5 py-0.5 text-xs rounded bg-musgo/10 text-musgo border border-musgo/20">
                          Exonerada
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {linea.cantidad} {linea.unidadMedidaComercial ?? ''}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <MontoDisplay monto={linea.precioUnitario} moneda={moneda} />
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs">
                      {linea.porcentajeImpuestoAplicado}%
                    </td>
                    <td className="px-3 py-2 text-right">
                      <MontoDisplay monto={linea.subtotal} moneda={moneda} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Medios de pago */}
      {factura.mediosPago.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-tinta border-b border-arena pb-1">Medios de pago</h2>
          <div className="space-y-1">
            {factura.mediosPago.map((mp) => (
              <div key={mp.orden} className="flex justify-between text-sm">
                <span className="text-grafito">
                  {mp.medioPagoOtros ?? TIPO_MEDIO_PAGO_LABELS[mp.tipoMedioPago] ?? mp.tipoMedioPago}
                </span>
                <MontoDisplay monto={mp.totalMedioPago} moneda={moneda} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Otros cargos */}
      {factura.otrosCargos.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-tinta border-b border-arena pb-1">Otros cargos</h2>
          <div className="space-y-1">
            {factura.otrosCargos.map((oc) => (
              <div key={oc.orden} className="flex justify-between text-sm">
                <span className="text-grafito">{oc.detalle ?? oc.nombreTercero ?? `Cargo ${oc.orden}`}</span>
                <MontoDisplay monto={oc.montoCargo} moneda={moneda} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Acciones */}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-arena">
        <BotonDescarga facturaId={id} tipo="pdf" etiqueta="Descargar PDF" />
        <BotonDescarga facturaId={id} tipo="xml-factura" etiqueta="Descargar XML de factura" />
        {factura.comprobanteId && ['ENVIADO', 'ACEPTADO', 'RECHAZADO'].includes(factura.estado) && (
          <BotonDescarga facturaId={id} tipo="xml-respuesta" etiqueta="Descargar XML de respuesta" />
        )}

        {puedeReenviar && (
          <ConPermiso codigo="factura.reenviar">
            <BotonReenvio facturaId={id} secundario={presentacion.accion === 'reenviar_secundario'} />
          </ConPermiso>
        )}

        {puedeEmitirNotaCreditoODebito && (
          <ConPermiso codigo="factura.crear">
            <Button asChild variant="outline" size="sm">
              <Link href={`/facturas/${id}/nota-debito/nueva`}>
                <NotePencil size={16} className="mr-1.5" />
                Nota de débito
              </Link>
            </Button>
          </ConPermiso>
        )}

        {puedeEmitirNotaCreditoODebito && (
          <ConPermiso codigo="factura.anular">
            <Button asChild variant="outline" size="sm">
              <Link href={`/facturas/${id}/nota-credito/nueva`}>
                <Receipt size={16} className="mr-1.5" />
                Nota de crédito
              </Link>
            </Button>
          </ConPermiso>
        )}
      </div>
    </div>
  );
}
