// Catálogos fijos de Hacienda (comprobante electrónico) — los códigos no cambian
// sin una nueva versión del esquema, así que se resuelven client-side sin llamar al backend.

export const TIPO_COMPROBANTE_LABELS: Record<string, string> = {
  '01': 'Factura Electrónica',
  '02': 'Nota de Débito Electrónica',
  '03': 'Nota de Crédito Electrónica',
  '04': 'Tiquete Electrónico',
  '05': 'Confirmación de aceptación del comprobante',
  '06': 'Confirmación de aceptación parcial del comprobante',
  '07': 'Confirmación de rechazo del comprobante',
  '08': 'Factura Electrónica de Compra',
  '09': 'Factura Electrónica de Exportación',
  '10': 'Recibo Electrónico de Pago',
};

export const TIPO_MEDIO_PAGO_LABELS: Record<string, string> = {
  '01': 'Efectivo',
  '02': 'Tarjeta',
  '03': 'Cheque',
  '04': 'Transferencia / depósito bancario',
  '05': 'Recaudado por terceros',
  '06': 'SINPE Móvil',
  '07': 'Plataforma digital',
  '99': 'Otros',
};

export const CODIGO_REFERENCIA_LABELS: Record<string, string> = {
  '01': 'Anula documento de referencia',
  '02': 'Corrige texto de documento de referencia',
  '04': 'Referencia a otro documento',
  '05': 'Sustituye comprobante provisional por contingencia',
  '06': 'Devolución de mercancía',
  '07': 'Sustituye comprobante electrónico',
  '08': 'Factura endosada',
  '09': 'Nota de crédito financiera',
  '10': 'Nota de débito financiera',
  '11': 'Proveedor no domiciliado',
  '12': 'Crédito por exoneración posterior a la facturación',
  '99': 'Otros',
};
