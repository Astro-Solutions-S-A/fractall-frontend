import * as z from 'zod';
import type { ClienteExoneracionResponse } from '@/lib/api/clientes';
import type { LineaWizard } from '@/app/(app)/facturas/nueva/reducer';
import {
  calcularSubtotalLinea,
  calcularSubtotalFactura,
  calcularIvaLinea,
  calcularIvaTotal,
  calcularTotalFactura,
  aCentavos,
} from '@/app/(app)/facturas/nueva/reducer';

// Re-export the pure calculation helpers so components in this route can
// import them from the local reducer, same as the Factura wizard does.
export {
  calcularSubtotalLinea,
  calcularSubtotalFactura,
  calcularIvaLinea,
  calcularIvaTotal,
  calcularTotalFactura,
  aCentavos,
};
export type { LineaWizard };

// ---------------------------------------------------------------------------
// Sub-types
// ---------------------------------------------------------------------------

export interface ExoneracionVigenteItem {
  id: string;
  descripcion: string;
}

export interface ErrorWizard {
  paso: 1 | 2 | 3;
  campo: string | null;
  mensaje: string;
}

// ---------------------------------------------------------------------------
// Wizard State
// ---------------------------------------------------------------------------

export interface WizardState {
  paso: 1 | 2 | 3;
  // Step 1
  clienteId: string | null;
  clienteNombre: string | null;
  clienteIdentificacion: string | null;
  exoneracionesVigentes: ExoneracionVigenteItem[];
  condicionVenta: string;
  plazoCredito: number | null;
  condicionVentaOtros: string;
  medioPago: string;
  moneda: 'CRC' | 'USD';
  tipoCambio: number;
  // Step 2
  lineas: LineaWizard[];
  // Submission
  errorServidor: ErrorWizard | null;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type WizardAction =
  | { type: 'SET_PASO'; paso: 1 | 2 | 3 }
  | {
      type: 'SET_CLIENTE';
      clienteId: string;
      clienteNombre: string;
      clienteIdentificacion: string;
    }
  | { type: 'QUITAR_CLIENTE' }
  | { type: 'SET_EXONERACIONES_VIGENTES'; exoneraciones: ClienteExoneracionResponse[] }
  | { type: 'SET_CONDICION_VENTA'; condicionVenta: string }
  | { type: 'SET_PLAZO_CREDITO'; plazoCredito: number | null }
  | { type: 'SET_CONDICION_VENTA_OTROS'; condicionVentaOtros: string }
  | { type: 'SET_MEDIO_PAGO'; medioPago: string }
  | { type: 'SET_MONEDA'; moneda: 'CRC' | 'USD'; tipoCambio: number }
  | { type: 'SET_TIPO_CAMBIO'; tipoCambio: number }
  | { type: 'SET_LINEA'; index: number; linea: Partial<LineaWizard> }
  | { type: 'ADD_LINEA' }
  | { type: 'REMOVE_LINEA'; index: number }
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
  medioPago: '01',
  moneda: 'CRC',
  tipoCambio: 1.0,
  lineas: [{ ...LINEA_VACIA }],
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

    case 'QUITAR_CLIENTE':
      return {
        ...state,
        clienteId: null,
        clienteNombre: null,
        clienteIdentificacion: null,
        exoneracionesVigentes: [],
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

    case 'SET_MEDIO_PAGO':
      return { ...state, medioPago: action.medioPago };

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

    case 'SET_ERROR_SERVIDOR':
      return { ...state, errorServidor: action.error };

    case 'CLEAR_ERROR':
      return { ...state, errorServidor: null };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Per-step Zod schemas
// ---------------------------------------------------------------------------

export const schemaPaso1 = z
  .object({
    // El input oculto que registra este campo (ver wizard-step-cliente.tsx) arranca en
    // '' en el DOM, no en undefined — sin este preprocess, "" falla .uuid() y bloquea
    // el paso 1 aunque el cliente sea opcional (venta de mostrador).
    clienteId: z.preprocess(
      (val) => (val === '' || val == null ? undefined : val),
      z.string().uuid('Cliente inválido').optional()
    ),
    condicionVenta: z.enum(['01', '02', '03', '04', '05', '06', '99'], {
      required_error: 'Seleccioná una condición de venta',
    }),
    plazoCredito: z
      .number({ invalid_type_error: 'Debe ser un número' })
      .int('Debe ser entero')
      .positive('Debe ser mayor que 0')
      .optional(),
    condicionVentaOtros: z.string().optional(),
    medioPago: z.string().min(1, 'Seleccioná un medio de pago'),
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
