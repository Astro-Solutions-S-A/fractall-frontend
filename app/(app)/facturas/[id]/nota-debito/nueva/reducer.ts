import * as z from 'zod';
import type { LineaWizard } from '@/app/(app)/facturas/nueva/reducer';
import {
  calcularSubtotalLinea,
  calcularSubtotalFactura,
  calcularIvaTotal,
  calcularTotalFactura,
  aCentavos,
} from '@/app/(app)/facturas/nueva/reducer';

// Re-export the pure calculation helpers so components in this route can
// import them from the local reducer, same as the Factura/Tiquete wizards do.
export {
  calcularSubtotalLinea,
  calcularSubtotalFactura,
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
  facturaOrigenId: string;
  facturaOrigenConsecutivo: string;
  clienteNombre: string;
  moneda: 'CRC' | 'USD';
  exoneracionesVigentes: ExoneracionVigenteItem[];
  // Step 1
  codigoReferencia: string;
  codigoReferenciaOtro: string;
  razon: string;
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
  | { type: 'SET_CODIGO_REFERENCIA'; codigoReferencia: string }
  | { type: 'SET_CODIGO_REFERENCIA_OTRO'; codigoReferenciaOtro: string }
  | { type: 'SET_RAZON'; razon: string }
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

export function construirEstadoInicial(params: {
  facturaOrigenId: string;
  facturaOrigenConsecutivo: string;
  clienteNombre: string;
  moneda: 'CRC' | 'USD';
  exoneracionesVigentes: ExoneracionVigenteItem[];
}): WizardState {
  return {
    paso: 1,
    facturaOrigenId: params.facturaOrigenId,
    facturaOrigenConsecutivo: params.facturaOrigenConsecutivo,
    clienteNombre: params.clienteNombre,
    moneda: params.moneda,
    exoneracionesVigentes: params.exoneracionesVigentes,
    codigoReferencia: '',
    codigoReferenciaOtro: '',
    razon: '',
    lineas: [{ ...LINEA_VACIA }],
    errorServidor: null,
  };
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_PASO':
      return { ...state, paso: action.paso };

    case 'SET_CODIGO_REFERENCIA':
      return {
        ...state,
        codigoReferencia: action.codigoReferencia,
        // reset dependent field when codigoReferencia changes away from '99'
        codigoReferenciaOtro:
          action.codigoReferencia === '99' ? state.codigoReferenciaOtro : '',
      };

    case 'SET_CODIGO_REFERENCIA_OTRO':
      return { ...state, codigoReferenciaOtro: action.codigoReferenciaOtro };

    case 'SET_RAZON':
      return { ...state, razon: action.razon };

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

export const schemaPasoMotivo = z
  .object({
    codigoReferencia: z.enum(
      ['01', '02', '04', '05', '06', '07', '08', '09', '10', '11', '12', '99'],
      { required_error: 'Seleccioná un código de referencia' }
    ),
    codigoReferenciaOtro: z.string().optional(),
    // Hacienda exige "Razón de referencia" pese a que el XSD la declara opcional
    // (minOccurs="0") — confirmado con un rechazo real en SANDBOX (código -131).
    razon: z.string().trim().min(1, 'Requerido').max(180, 'Máximo 180 caracteres'),
  })
  .superRefine((data, ctx) => {
    if (data.codigoReferencia === '99' && !data.codigoReferenciaOtro?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['codigoReferenciaOtro'],
        message: 'Requerido cuando el código es "Otros"',
      });
    }
  });

export type SchemaPasoMotivoValues = z.infer<typeof schemaPasoMotivo>;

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

export const schemaPasoLineas = z.object({
  lineas: z
    .array(schemaLineaWizard)
    .min(1, 'Debe agregar al menos una línea de producto'),
});

export type SchemaPasoLineasValues = z.infer<typeof schemaPasoLineas>;
