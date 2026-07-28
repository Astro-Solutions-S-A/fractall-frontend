import * as z from 'zod';
import type { ClienteExoneracionResponse } from '@/lib/api/clientes';

// ---------------------------------------------------------------------------
// Sub-types
// ---------------------------------------------------------------------------

export interface ExoneracionVigenteItem {
  id: string;
  descripcion: string;
}

export interface LineaWizard {
  productoId: string | null;
  productoDescripcion: string | null;
  cantidad: number;
  precioUnitario: number;
  porcentajeImpuesto: number;
  descuentoMonto: number;
  descuentoRazon: string;
  exoneracionId: string | null;
}

export interface MedioPagoWizard {
  tipoMedioPago: string;
  medioPagoOtros: string;
  totalMedioPago: number;
}

export interface OtroCargoWizard {
  tipoDocumentoOc: string;
  tipoDocumentoOtros: string;
  detalle: string;
  montoCargo: number;
  nombreTercero: string;
  identificacionTipo: string;
  identificacionNumero: string;
}

export interface ErrorWizard {
  paso: 1 | 2 | 3 | 4;
  campo: string | null;
  mensaje: string;
}

// ---------------------------------------------------------------------------
// Wizard State
// ---------------------------------------------------------------------------

export interface WizardState {
  paso: 1 | 2 | 3 | 4;
  // Step 1
  clienteId: string | null;
  clienteNombre: string | null;
  clienteIdentificacion: string | null;
  exoneracionesVigentes: ExoneracionVigenteItem[];
  condicionVenta: string;
  plazoCredito: number | null;
  condicionVentaOtros: string;
  moneda: 'CRC' | 'USD';
  tipoCambio: number;
  // Step 2
  lineas: LineaWizard[];
  // Step 3
  mediosPago: MedioPagoWizard[];
  otrosCargos: OtroCargoWizard[];
  // Submission
  errorServidor: ErrorWizard | null;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type WizardAction =
  | { type: 'SET_PASO'; paso: 1 | 2 | 3 | 4 }
  | {
      type: 'SET_CLIENTE';
      clienteId: string;
      clienteNombre: string;
      clienteIdentificacion: string;
    }
  | { type: 'SET_EXONERACIONES_VIGENTES'; exoneraciones: ClienteExoneracionResponse[] }
  | { type: 'SET_CONDICION_VENTA'; condicionVenta: string }
  | { type: 'SET_PLAZO_CREDITO'; plazoCredito: number | null }
  | { type: 'SET_CONDICION_VENTA_OTROS'; condicionVentaOtros: string }
  | { type: 'SET_MONEDA'; moneda: 'CRC' | 'USD'; tipoCambio: number }
  | { type: 'SET_TIPO_CAMBIO'; tipoCambio: number }
  | { type: 'SET_LINEA'; index: number; linea: Partial<LineaWizard> }
  | { type: 'ADD_LINEA' }
  | { type: 'REMOVE_LINEA'; index: number }
  | { type: 'SET_MEDIOS_PAGO'; mediosPago: MedioPagoWizard[] }
  | { type: 'SET_OTROS_CARGOS'; otrosCargos: OtroCargoWizard[] }
  | { type: 'ADD_OTRO_CARGO'; otroCargo: OtroCargoWizard }
  | { type: 'REMOVE_OTRO_CARGO'; index: number }
  | { type: 'SET_ERROR_SERVIDOR'; error: ErrorWizard }
  | { type: 'CLEAR_ERROR' };

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

export const LINEA_VACIA: LineaWizard = {
  productoId: null,
  productoDescripcion: null,
  cantidad: 1,
  precioUnitario: 0,
  porcentajeImpuesto: 0,
  descuentoMonto: 0,
  descuentoRazon: '',
  exoneracionId: null,
};

export const INITIAL_STATE: WizardState = {
  paso: 1,
  clienteId: null,
  clienteNombre: null,
  clienteIdentificacion: null,
  exoneracionesVigentes: [],
  condicionVenta: '01',
  plazoCredito: null,
  condicionVentaOtros: '',
  moneda: 'CRC',
  tipoCambio: 1.0,
  lineas: [{ ...LINEA_VACIA }],
  mediosPago: [],
  otrosCargos: [],
  errorServidor: null,
};

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_PASO':
      return { ...state, paso: action.paso };

    case 'SET_CLIENTE':
      return {
        ...state,
        clienteId: action.clienteId,
        clienteNombre: action.clienteNombre,
        clienteIdentificacion: action.clienteIdentificacion,
        // reset exoneraciones when client changes
        exoneracionesVigentes: [],
        // reset exoneracionId on all lines when client changes
        lineas: state.lineas.map((l) => ({ ...l, exoneracionId: null })),
      };

    case 'SET_EXONERACIONES_VIGENTES': {
      const items: ExoneracionVigenteItem[] = action.exoneraciones.map((e) => ({
        id: e.id,
        descripcion: `${e.tipoDocumento} — ${e.porcentajeExoneracion}%${
          e.nombreInstitucion ? ` (${e.nombreInstitucion})` : ''
        }`,
      }));
      return { ...state, exoneracionesVigentes: items };
    }

    case 'SET_CONDICION_VENTA':
      return {
        ...state,
        condicionVenta: action.condicionVenta,
        // reset dependent fields when condicion changes
        plazoCredito: action.condicionVenta === '02' ? state.plazoCredito : null,
        condicionVentaOtros: action.condicionVenta === '99' ? state.condicionVentaOtros : '',
      };

    case 'SET_PLAZO_CREDITO':
      return { ...state, plazoCredito: action.plazoCredito };

    case 'SET_CONDICION_VENTA_OTROS':
      return { ...state, condicionVentaOtros: action.condicionVentaOtros };

    case 'SET_MONEDA':
      return {
        ...state,
        moneda: action.moneda,
        tipoCambio: action.moneda === 'CRC' ? 1.0 : action.tipoCambio,
      };

    case 'SET_TIPO_CAMBIO':
      return { ...state, tipoCambio: action.tipoCambio };

    case 'SET_LINEA': {
      const nuevasLineas = state.lineas.map((linea, i) =>
        i === action.index ? { ...linea, ...action.linea } : linea
      );
      return { ...state, lineas: nuevasLineas };
    }

    case 'ADD_LINEA':
      return { ...state, lineas: [...state.lineas, { ...LINEA_VACIA }] };

    case 'REMOVE_LINEA': {
      if (state.lineas.length <= 1) return state;
      return {
        ...state,
        lineas: state.lineas.filter((_, i) => i !== action.index),
      };
    }

    case 'SET_MEDIOS_PAGO':
      return { ...state, mediosPago: action.mediosPago };

    case 'SET_OTROS_CARGOS':
      return { ...state, otrosCargos: action.otrosCargos };

    case 'ADD_OTRO_CARGO':
      return { ...state, otrosCargos: [...state.otrosCargos, action.otroCargo] };

    case 'REMOVE_OTRO_CARGO':
      return {
        ...state,
        otrosCargos: state.otrosCargos.filter((_, i) => i !== action.index),
      };

    case 'SET_ERROR_SERVIDOR':
      return { ...state, errorServidor: action.error };

    case 'CLEAR_ERROR':
      return { ...state, errorServidor: null };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Pure helper functions (no side effects, no hooks)
// ---------------------------------------------------------------------------

/** Convert a monetary amount to integer cents to avoid float drift */
export const aCentavos = (monto: number): number => Math.round(monto * 100);

/** Line subtotal: cantidad * precioUnitario - descuentoMonto */
export function calcularSubtotalLinea(linea: LineaWizard): number {
  return linea.cantidad * linea.precioUnitario - linea.descuentoMonto;
}

/** Sum of all line subtotals (before tax) */
export function calcularSubtotalFactura(lineas: LineaWizard[]): number {
  return lineas.reduce((sum, l) => sum + calcularSubtotalLinea(l), 0);
}

/** Estimated IVA for a single line (display only — backend is authoritative) */
export function calcularIvaLinea(linea: LineaWizard): number {
  return calcularSubtotalLinea(linea) * (linea.porcentajeImpuesto / 100);
}

/** Total estimated IVA across all lines */
export function calcularIvaTotal(lineas: LineaWizard[]): number {
  return lineas.reduce((sum, l) => sum + calcularIvaLinea(l), 0);
}

/** Grand total: subtotal + IVA (estimate) + otros cargos */
export function calcularTotalFactura(lineas: LineaWizard[], otrosCargos: OtroCargoWizard[] = []): number {
  const totalOtrosCargos = otrosCargos.reduce((sum, c) => sum + (c.montoCargo ?? 0), 0);
  return calcularSubtotalFactura(lineas) + calcularIvaTotal(lineas) + totalOtrosCargos;
}

/** Sum of all payment method amounts */
export function calcularTotalMediosPago(mediosPago: MedioPagoWizard[]): number {
  return mediosPago.reduce((sum, m) => sum + m.totalMedioPago, 0);
}

/** Whether payment methods sum matches the invoice total (integer-cent comparison) */
export function coincideTotalMediosPago(
  mediosPago: MedioPagoWizard[],
  totalFactura: number
): boolean {
  const sumaCents = mediosPago.reduce((sum, m) => sum + aCentavos(m.totalMedioPago), 0);
  return sumaCents === aCentavos(totalFactura);
}

/** Delta between payment total and invoice total (for display on mismatch) */
export function calcularDeltaMediosPago(
  mediosPago: MedioPagoWizard[],
  totalFactura: number
): number {
  return calcularTotalMediosPago(mediosPago) - totalFactura;
}

// ---------------------------------------------------------------------------
// Per-step Zod schemas
// ---------------------------------------------------------------------------

export const schemaPaso1 = z
  .object({
    clienteId: z.string().uuid('Seleccioná un cliente válido'),
    condicionVenta: z.enum(['01', '02', '03', '04', '05', '06', '99'], {
      required_error: 'Seleccioná una condición de venta',
    }),
    plazoCredito: z
      .number({ invalid_type_error: 'Debe ser un número' })
      .int('Debe ser entero')
      .positive('Debe ser mayor que 0')
      .optional(),
    condicionVentaOtros: z.string().optional(),
    moneda: z.enum(['CRC', 'USD'], { required_error: 'Seleccioná una moneda' }),
    tipoCambio: z.number({ invalid_type_error: 'Debe ser un número' }),
  })
  .superRefine((data, ctx) => {
    if (data.condicionVenta === '02' && !data.plazoCredito) {
      ctx.addIssue({
        code: 'custom',
        path: ['plazoCredito'],
        message: 'Requerido para crédito',
      });
    }
    if (data.condicionVenta === '99' && !data.condicionVentaOtros?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['condicionVentaOtros'],
        message: 'Requerido cuando la condición es "Otros"',
      });
    }
    if (data.moneda === 'USD') {
      if (data.tipoCambio < 400 || data.tipoCambio > 700) {
        ctx.addIssue({
          code: 'custom',
          path: ['tipoCambio'],
          message: 'Fuera del rango esperado: ₡400 – ₡700 por USD',
        });
      }
    }
  });

export type SchemaPaso1Values = z.infer<typeof schemaPaso1>;

const schemaLineaWizard = z.object({
  productoId: z.string().uuid('Seleccioná un producto'),
  productoDescripcion: z.string().nullable(),
  cantidad: z.number({ invalid_type_error: 'Requerido' }).positive('Debe ser mayor que 0'),
  precioUnitario: z.number({ invalid_type_error: 'Requerido' }).min(0, 'No puede ser negativo'),
  porcentajeImpuesto: z.number().min(0),
  descuentoMonto: z.number().min(0).default(0),
  descuentoRazon: z.string().default(''),
  exoneracionId: z.string().nullable().default(null),
});

export const schemaPaso2 = z.object({
  lineas: z
    .array(schemaLineaWizard)
    .min(1, 'Debe agregar al menos una línea de producto'),
});

export type SchemaPaso2Values = z.infer<typeof schemaPaso2>;

// ---------------------------------------------------------------------------
// Step 3 Zod schema — medios de pago and otros cargos
// ---------------------------------------------------------------------------

const schemaMedioPago = z
  .object({
    tipoMedioPago: z.string().min(1, 'Seleccioná un tipo de medio de pago'),
    medioPagoOtros: z.string().optional(),
    totalMedioPago: z
      .number({ invalid_type_error: 'Requerido' })
      .min(0, 'No puede ser negativo'),
  })
  .superRefine((data, ctx) => {
    if (data.tipoMedioPago === '99' && !data.medioPagoOtros?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['medioPagoOtros'],
        message: 'Requerido cuando el tipo es "Otros"',
      });
    }
  });

const schemaOtroCargo = z
  .object({
    tipoDocumentoOc: z.string().min(1, 'Seleccioná un tipo de documento'),
    tipoDocumentoOtros: z.string().optional(),
    detalle: z.string().optional(),
    montoCargo: z
      .number({ invalid_type_error: 'Requerido' })
      .min(0, 'No puede ser negativo'),
    nombreTercero: z.string().optional(),
    identificacionTipo: z.string().optional(),
    identificacionNumero: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tipoDocumentoOc === '99' && !data.tipoDocumentoOtros?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['tipoDocumentoOtros'],
        message: 'Requerido cuando el tipo es "Otros"',
      });
    }
  });

export const schemaPaso3 = z.object({
  mediosPago: z
    .array(schemaMedioPago)
    .min(1, 'Debe agregar al menos un medio de pago')
    .max(4, 'Máximo 4 medios de pago'),
  otrosCargos: z.array(schemaOtroCargo).optional(),
});

export type SchemaPaso3Values = z.infer<typeof schemaPaso3>;
