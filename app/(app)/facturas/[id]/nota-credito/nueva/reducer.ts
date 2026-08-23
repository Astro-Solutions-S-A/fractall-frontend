import * as z from 'zod';

// ---------------------------------------------------------------------------
// Sub-types
// ---------------------------------------------------------------------------

export interface LineaNcSeleccionable {
  lineaFacturaOrigenId: string;
  numeroLinea: number;
  codigoCabysAplicado: string;
  unidadMedidaComercial: string | null;
  cantidadOrigen: number;
  precioUnitario: number;
  subtotalOrigen: number;
  porcentajeImpuestoAplicado: number;
  seleccionada: boolean;
  cantidadAcreditar: number;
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
  // Step 1
  codigoReferencia: string;
  codigoReferenciaOtro: string;
  razon: string;
  // Step 2 — todas las líneas de la factura origen, fijas
  lineas: LineaNcSeleccionable[];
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
  | { type: 'TOGGLE_LINEA'; index: number }
  | { type: 'SET_CANTIDAD_ACREDITAR'; index: number; cantidad: number }
  | { type: 'SET_ERROR_SERVIDOR'; error: ErrorWizard }
  | { type: 'CLEAR_ERROR' };

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

export function construirEstadoInicial(params: {
  facturaOrigenId: string;
  facturaOrigenConsecutivo: string;
  clienteNombre: string;
  moneda: 'CRC' | 'USD';
  lineasOrigen: Omit<LineaNcSeleccionable, 'seleccionada' | 'cantidadAcreditar'>[];
}): WizardState {
  return {
    paso: 1,
    facturaOrigenId: params.facturaOrigenId,
    facturaOrigenConsecutivo: params.facturaOrigenConsecutivo,
    clienteNombre: params.clienteNombre,
    moneda: params.moneda,
    codigoReferencia: '',
    codigoReferenciaOtro: '',
    razon: '',
    lineas: params.lineasOrigen.map((linea) => ({
      ...linea,
      seleccionada: false,
      cantidadAcreditar: linea.cantidadOrigen,
    })),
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

    case 'TOGGLE_LINEA': {
      const nuevasLineas = state.lineas.map((linea, i) =>
        i === action.index ? { ...linea, seleccionada: !linea.seleccionada } : linea
      );
      return { ...state, lineas: nuevasLineas };
    }

    case 'SET_CANTIDAD_ACREDITAR': {
      const nuevasLineas = state.lineas.map((linea, i) =>
        i === action.index ? { ...linea, cantidadAcreditar: action.cantidad } : linea
      );
      return { ...state, lineas: nuevasLineas };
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
// Cálculo — estimaciones de línea (el backend es la fuente de verdad)
// ---------------------------------------------------------------------------

export function calcularSubtotalAcreditar(linea: LineaNcSeleccionable): number {
  if (linea.cantidadOrigen <= 0) return 0;
  return linea.subtotalOrigen * (linea.cantidadAcreditar / linea.cantidadOrigen);
}

export function calcularIvaAcreditar(linea: LineaNcSeleccionable): number {
  return calcularSubtotalAcreditar(linea) * (linea.porcentajeImpuestoAplicado / 100);
}

export function calcularSubtotalTotalAcreditar(lineas: LineaNcSeleccionable[]): number {
  return lineas
    .filter((l) => l.seleccionada)
    .reduce((acc, l) => acc + calcularSubtotalAcreditar(l), 0);
}

export function calcularIvaTotalAcreditar(lineas: LineaNcSeleccionable[]): number {
  return lineas
    .filter((l) => l.seleccionada)
    .reduce((acc, l) => acc + calcularIvaAcreditar(l), 0);
}

export function calcularTotalAcreditar(lineas: LineaNcSeleccionable[]): number {
  return calcularSubtotalTotalAcreditar(lineas) + calcularIvaTotalAcreditar(lineas);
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

const schemaLineaNc = z.object({
  lineaFacturaOrigenId: z.string(),
  seleccionada: z.boolean(),
  cantidadAcreditar: z.number(),
  cantidadOrigen: z.number(),
});

export const schemaPasoLineas = z
  .object({
    lineas: z.array(schemaLineaNc),
  })
  .superRefine((data, ctx) => {
    const seleccionadas = data.lineas.filter((l) => l.seleccionada);
    if (seleccionadas.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['lineas'],
        message: 'Seleccioná al menos una línea para acreditar',
      });
      return;
    }
    data.lineas.forEach((linea, index) => {
      if (!linea.seleccionada) return;
      if (!(linea.cantidadAcreditar > 0)) {
        ctx.addIssue({
          code: 'custom',
          path: ['lineas', index, 'cantidadAcreditar'],
          message: `La cantidad a acreditar de la línea ${index + 1} debe ser mayor que 0`,
        });
      } else if (linea.cantidadAcreditar > linea.cantidadOrigen) {
        ctx.addIssue({
          code: 'custom',
          path: ['lineas', index, 'cantidadAcreditar'],
          message: `La cantidad a acreditar de la línea ${index + 1} no puede exceder la cantidad facturada`,
        });
      }
    });
  });

export type SchemaPasoLineasValues = z.infer<typeof schemaPasoLineas>;
