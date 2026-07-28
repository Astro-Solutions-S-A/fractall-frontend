'use client';

import * as React from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MontoDisplay } from '@/components/dominio/monto-display';

import type { WizardAction, WizardState, MedioPagoWizard, OtroCargoWizard } from '../reducer';
import {
  calcularTotalFactura,
  calcularTotalMediosPago,
  coincideTotalMediosPago,
  calcularDeltaMediosPago,
  schemaPaso3,
} from '../reducer';

// ---------------------------------------------------------------------------
// Catalogs
// ---------------------------------------------------------------------------

const TIPOS_MEDIO_PAGO = [
  { valor: '01', etiqueta: 'Efectivo' },
  { valor: '02', etiqueta: 'Tarjeta' },
  { valor: '03', etiqueta: 'Cheque' },
  { valor: '04', etiqueta: 'Transferencia / depósito bancario' },
  { valor: '05', etiqueta: 'Recaudado por terceros' },
  { valor: '06', etiqueta: 'SINPE Móvil' },
  { valor: '07', etiqueta: 'Plataforma digital' },
  { valor: '99', etiqueta: 'Otros' },
] as const;

const TIPOS_DOCUMENTO_OC = [
  { valor: '01', etiqueta: '01 — Deuda' },
  { valor: '02', etiqueta: '02 — Anticipo' },
  { valor: '03', etiqueta: '03 — Transporte' },
  { valor: '04', etiqueta: '04 — Seguro' },
  { valor: '05', etiqueta: '05 — Intereses' },
  { valor: '06', etiqueta: '06 — Servicios' },
  { valor: '07', etiqueta: '07 — Productos' },
  { valor: '08', etiqueta: '08 — Otros cargos no gravados' },
  { valor: '09', etiqueta: '09 — Descuentos' },
  { valor: '10', etiqueta: '10 — Comisiones' },
  { valor: '99', etiqueta: '99 — Otros' },
] as const;

const MEDIO_PAGO_VACIO: MedioPagoWizard = {
  tipoMedioPago: '01',
  medioPagoOtros: '',
  totalMedioPago: 0,
};

const OTRO_CARGO_VACIO: OtroCargoWizard = {
  tipoDocumentoOc: '01',
  tipoDocumentoOtros: '',
  detalle: '',
  montoCargo: 0,
  nombreTercero: '',
  identificacionTipo: '',
  identificacionNumero: '',
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface WizardStepMediosPagoProps {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function WizardStepMediosPago({ state, dispatch }: WizardStepMediosPagoProps) {
  // Local copies so changes are batched before being dispatched on advance
  const [mediosPago, setMediosPago] = React.useState<MedioPagoWizard[]>(
    state.mediosPago.length > 0 ? state.mediosPago : [{ ...MEDIO_PAGO_VACIO }]
  );
  const [otrosCargos, setOtrosCargos] = React.useState<OtroCargoWizard[]>(
    state.otrosCargos
  );
  const [cargosAbiertos, setCargosAbiertos] = React.useState(state.otrosCargos.length > 0);
  const [errores, setErrores] = React.useState<Record<string, string>>({});

  // Derived totals
  const totalFactura = React.useMemo(() => calcularTotalFactura(state.lineas, state.otrosCargos), [state.lineas, state.otrosCargos]);
  const sumaMediosPago = React.useMemo(
    () => calcularTotalMediosPago(mediosPago),
    [mediosPago]
  );
  const coincide = React.useMemo(
    () => coincideTotalMediosPago(mediosPago, totalFactura),
    [mediosPago, totalFactura]
  );
  const delta = React.useMemo(
    () => calcularDeltaMediosPago(mediosPago, totalFactura),
    [mediosPago, totalFactura]
  );

  // ---------------------------------------------------------------------------
  // Medios de pago helpers
  // ---------------------------------------------------------------------------

  function actualizarMedio(index: number, patch: Partial<MedioPagoWizard>) {
    setMediosPago((prev) =>
      prev.map((m, i) => (i === index ? { ...m, ...patch } : m))
    );
  }

  function agregarMedio() {
    if (mediosPago.length >= 4) return;
    setMediosPago((prev) => [...prev, { ...MEDIO_PAGO_VACIO }]);
  }

  function eliminarMedio(index: number) {
    if (mediosPago.length <= 1) return;
    setMediosPago((prev) => prev.filter((_, i) => i !== index));
  }

  // ---------------------------------------------------------------------------
  // Otros cargos helpers
  // ---------------------------------------------------------------------------

  function actualizarCargo(index: number, patch: Partial<OtroCargoWizard>) {
    setOtrosCargos((prev) =>
      prev.map((c, i) => (i === index ? { ...c, ...patch } : c))
    );
  }

  function agregarCargo() {
    setOtrosCargos((prev) => [...prev, { ...OTRO_CARGO_VACIO }]);
  }

  function eliminarCargo(index: number) {
    setOtrosCargos((prev) => prev.filter((_, i) => i !== index));
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  function handleAnterior() {
    dispatch({ type: 'SET_MEDIOS_PAGO', mediosPago });
    dispatch({ type: 'SET_OTROS_CARGOS', otrosCargos });
    dispatch({ type: 'SET_PASO', paso: 2 });
  }

  function handleSiguiente() {
    // Zod validation on medios de pago
    const parsed = schemaPaso3.safeParse({ mediosPago, otrosCargos });
    if (!parsed.success) {
      const mapa: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        mapa[issue.path.join('.')] = issue.message;
      });
      setErrores(mapa);
      return;
    }

    if (!coincide) {
      setErrores({ _crossValidation: 'Los medios de pago no coinciden con el total de la factura.' });
      return;
    }

    setErrores({});
    dispatch({ type: 'SET_MEDIOS_PAGO', mediosPago });
    dispatch({ type: 'SET_OTROS_CARGOS', otrosCargos });
    dispatch({ type: 'SET_PASO', paso: 4 });
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Paso 3 — Medios de pago</h2>
        <p className="text-sm text-muted-foreground">
          Indicá cómo se cobra la factura. La suma debe coincidir exactamente con el total.
        </p>
      </div>

      {/* Cross-validation totals panel */}
      <div className="rounded-md border bg-muted/40 px-4 py-3 space-y-1 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Total a cobrar:</span>
          <span className="font-semibold">
            <MontoDisplay monto={totalFactura} moneda={state.moneda} />
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Total medios de pago:</span>
          <span className={coincide ? 'text-green-700' : 'text-destructive'}>
            <MontoDisplay monto={sumaMediosPago} moneda={state.moneda} />
          </span>
        </div>
        {!coincide && mediosPago.length > 0 && (
          <div className="flex items-center justify-between text-destructive font-medium">
            <span>Diferencia:</span>
            <MontoDisplay monto={Math.abs(delta)} moneda={state.moneda} />
          </div>
        )}
      </div>

      {errores._crossValidation && (
        <p className="text-sm text-destructive">{errores._crossValidation}</p>
      )}

      {/* Medios de pago rows */}
      <div className="space-y-4">
        {mediosPago.map((medio, index) => (
          <div
            key={index}
            className="rounded-md border px-4 py-4 space-y-3 bg-background"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Medio {index + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => eliminarMedio(index)}
                disabled={mediosPago.length <= 1}
                aria-label={`Eliminar medio ${index + 1}`}
                className="h-7 w-7"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Tipo medio de pago */}
            <div className="space-y-1">
              <Label htmlFor={`tipo-medio-${index}`} className="text-xs">
                Tipo de medio de pago
              </Label>
              <Select
                value={medio.tipoMedioPago}
                onValueChange={(v) => actualizarMedio(index, { tipoMedioPago: v })}
              >
                <SelectTrigger id={`tipo-medio-${index}`} className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS_MEDIO_PAGO.map((t) => (
                    <SelectItem key={t.valor} value={t.valor}>
                      {t.etiqueta}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errores[`mediosPago.${index}.tipoMedioPago`] && (
                <p className="text-xs text-destructive">
                  {errores[`mediosPago.${index}.tipoMedioPago`]}
                </p>
              )}
            </div>

            {/* medioPagoOtros — only when tipo = 99 */}
            {medio.tipoMedioPago === '99' && (
              <div className="space-y-1">
                <Label htmlFor={`medio-otros-${index}`} className="text-xs">
                  Descripción del medio de pago
                </Label>
                <Input
                  id={`medio-otros-${index}`}
                  value={medio.medioPagoOtros}
                  onChange={(e) => actualizarMedio(index, { medioPagoOtros: e.target.value })}
                  placeholder="Describe el medio de pago"
                  className="h-8 text-sm"
                />
                {errores[`mediosPago.${index}.medioPagoOtros`] && (
                  <p className="text-xs text-destructive">
                    {errores[`mediosPago.${index}.medioPagoOtros`]}
                  </p>
                )}
              </div>
            )}

            {/* Total */}
            <div className="space-y-1">
              <Label htmlFor={`total-medio-${index}`} className="text-xs">
                Monto
              </Label>
              <Input
                id={`total-medio-${index}`}
                type="number"
                min={0}
                step={0.01}
                value={medio.totalMedioPago === 0 ? '' : medio.totalMedioPago}
                onChange={(e) =>
                  actualizarMedio(index, {
                    totalMedioPago: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="0.00"
                className="h-8 text-sm"
              />
              {errores[`mediosPago.${index}.totalMedioPago`] && (
                <p className="text-xs text-destructive">
                  {errores[`mediosPago.${index}.totalMedioPago`]}
                </p>
              )}
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={agregarMedio}
          disabled={mediosPago.length >= 4}
          className="gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          Agregar medio de pago
        </Button>
        {mediosPago.length >= 4 && (
          <p className="text-xs text-muted-foreground">Máximo 4 medios de pago.</p>
        )}
      </div>

      {/* Otros cargos — collapsible */}
      <div className="rounded-md border">
        <button
          type="button"
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium hover:bg-muted/30 transition-colors"
          onClick={() => setCargosAbiertos((prev) => !prev)}
          aria-expanded={cargosAbiertos}
        >
          <span>Otros cargos (opcional)</span>
          {cargosAbiertos ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {cargosAbiertos && (
          <div className="px-4 pb-4 space-y-4 border-t">
            {otrosCargos.length === 0 && (
              <p className="text-sm text-muted-foreground pt-3">
                Sin otros cargos. Usá el botón para agregar.
              </p>
            )}

            {otrosCargos.map((cargo, index) => (
              <div
                key={index}
                className="rounded-md border px-4 py-4 space-y-3 bg-background mt-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">
                    Cargo {index + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => eliminarCargo(index)}
                    aria-label={`Eliminar cargo ${index + 1}`}
                    className="h-7 w-7"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Tipo documento OC */}
                <div className="space-y-1">
                  <Label htmlFor={`tipo-doc-oc-${index}`} className="text-xs">
                    Tipo de documento
                  </Label>
                  <Select
                    value={cargo.tipoDocumentoOc}
                    onValueChange={(v) => actualizarCargo(index, { tipoDocumentoOc: v })}
                  >
                    <SelectTrigger id={`tipo-doc-oc-${index}`} className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIPOS_DOCUMENTO_OC.map((t) => (
                        <SelectItem key={t.valor} value={t.valor}>
                          {t.etiqueta}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errores[`otrosCargos.${index}.tipoDocumentoOc`] && (
                    <p className="text-xs text-destructive">
                      {errores[`otrosCargos.${index}.tipoDocumentoOc`]}
                    </p>
                  )}
                </div>

                {/* tipoDocumentoOtros — only when tipo = 99 */}
                {cargo.tipoDocumentoOc === '99' && (
                  <div className="space-y-1">
                    <Label htmlFor={`tipo-doc-oc-otros-${index}`} className="text-xs">
                      Descripción del tipo de documento
                    </Label>
                    <Input
                      id={`tipo-doc-oc-otros-${index}`}
                      value={cargo.tipoDocumentoOtros}
                      onChange={(e) =>
                        actualizarCargo(index, { tipoDocumentoOtros: e.target.value })
                      }
                      placeholder="Descríbilo"
                      className="h-8 text-sm"
                    />
                    {errores[`otrosCargos.${index}.tipoDocumentoOtros`] && (
                      <p className="text-xs text-destructive">
                        {errores[`otrosCargos.${index}.tipoDocumentoOtros`]}
                      </p>
                    )}
                  </div>
                )}

                {/* Detalle */}
                <div className="space-y-1">
                  <Label htmlFor={`detalle-cargo-${index}`} className="text-xs">
                    Detalle
                  </Label>
                  <Input
                    id={`detalle-cargo-${index}`}
                    value={cargo.detalle}
                    onChange={(e) => actualizarCargo(index, { detalle: e.target.value })}
                    placeholder="Descripción del cargo"
                    className="h-8 text-sm"
                  />
                </div>

                {/* Monto */}
                <div className="space-y-1">
                  <Label htmlFor={`monto-cargo-${index}`} className="text-xs">
                    Monto
                  </Label>
                  <Input
                    id={`monto-cargo-${index}`}
                    type="number"
                    min={0}
                    step={0.01}
                    value={cargo.montoCargo === 0 ? '' : cargo.montoCargo}
                    onChange={(e) =>
                      actualizarCargo(index, {
                        montoCargo: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="0.00"
                    className="h-8 text-sm"
                  />
                  {errores[`otrosCargos.${index}.montoCargo`] && (
                    <p className="text-xs text-destructive">
                      {errores[`otrosCargos.${index}.montoCargo`]}
                    </p>
                  )}
                </div>

                {/* Optional: nombre tercero */}
                <div className="space-y-1">
                  <Label htmlFor={`nombre-tercero-${index}`} className="text-xs">
                    Nombre tercero (opcional)
                  </Label>
                  <Input
                    id={`nombre-tercero-${index}`}
                    value={cargo.nombreTercero}
                    onChange={(e) =>
                      actualizarCargo(index, { nombreTercero: e.target.value })
                    }
                    placeholder="Nombre del tercero"
                    className="h-8 text-sm"
                  />
                </div>

                {/* Optional: identificacion tercero */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor={`id-tipo-${index}`} className="text-xs">
                      Tipo ID tercero (opcional)
                    </Label>
                    <Input
                      id={`id-tipo-${index}`}
                      value={cargo.identificacionTipo}
                      onChange={(e) =>
                        actualizarCargo(index, { identificacionTipo: e.target.value })
                      }
                      placeholder="Ej: 01"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`id-numero-${index}`} className="text-xs">
                      Número ID tercero (opcional)
                    </Label>
                    <Input
                      id={`id-numero-${index}`}
                      value={cargo.identificacionNumero}
                      onChange={(e) =>
                        actualizarCargo(index, { identificacionNumero: e.target.value })
                      }
                      placeholder="Número"
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={agregarCargo}
              className="gap-1.5 mt-2"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar cargo
            </Button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={handleAnterior}>
          ← Anterior
        </Button>
        <Button
          type="button"
          onClick={handleSiguiente}
          disabled={!coincide}
          title={
            !coincide
              ? 'Los medios de pago deben coincidir con el total antes de continuar'
              : undefined
          }
        >
          Siguiente →
        </Button>
      </div>
    </div>
  );
}
