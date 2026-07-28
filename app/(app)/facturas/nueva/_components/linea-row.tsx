'use client';

import * as React from 'react';
import { Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MontoDisplay } from '@/components/dominio/monto-display';
import { BuscadorProducto } from '@/components/dominio/buscador-producto';
import type { ProductoResponse } from '@/lib/api/productos';

import type { WizardAction, WizardState, LineaWizard } from '../reducer';
import { calcularSubtotalLinea } from '../reducer';
import { SelectorExoneracion } from './selector-exoneracion';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface LineaRowProps {
  index: number;
  linea: LineaWizard;
  exoneracionesVigentes: WizardState['exoneracionesVigentes'];
  moneda: WizardState['moneda'];
  dispatch: React.Dispatch<WizardAction>;
  isOnlyLine: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LineaRow({
  index,
  linea,
  exoneracionesVigentes,
  moneda,
  dispatch,
  isOnlyLine,
}: LineaRowProps) {
  const [showDescuento, setShowDescuento] = React.useState(
    linea.descuentoMonto > 0 || linea.descuentoRazon.length > 0
  );

  function setLinea(patch: Partial<LineaWizard>) {
    dispatch({ type: 'SET_LINEA', index, linea: patch });
  }

  function handleProductoSeleccionado(producto: ProductoResponse) {
    setLinea({
      productoId: producto.id,
      productoDescripcion: producto.descripcion,
      precioUnitario: producto.precioVenta,
      porcentajeImpuesto: producto.porcentajeImpuesto,
    });
  }

  const subtotal = calcularSubtotalLinea(linea);
  const lineaLabel = `Línea ${index + 1}`;

  return (
    <div className="rounded-md border border-border p-4 space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{lineaLabel}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => dispatch({ type: 'REMOVE_LINEA', index })}
          disabled={isOnlyLine}
          aria-label={`Eliminar ${lineaLabel}`}
          className="h-8 w-8 text-muted-foreground hover:text-destructive disabled:opacity-30"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Producto */}
      <div className="space-y-1.5">
        <Label>Producto *</Label>
        <BuscadorProducto onSeleccionar={handleProductoSeleccionado} />
        {linea.productoDescripcion && (
          <p className="text-xs text-muted-foreground">{linea.productoDescripcion}</p>
        )}
      </div>

      {/* Cantidad + Precio unitario */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor={`cantidad-${index}`}>Cantidad *</Label>
          <Input
            id={`cantidad-${index}`}
            type="number"
            min={0.001}
            step="any"
            value={linea.cantidad}
            onChange={(e) =>
              setLinea({ cantidad: e.target.value === '' ? 0 : Number(e.target.value) })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`precio-${index}`}>Precio unitario *</Label>
          <Input
            id={`precio-${index}`}
            type="number"
            min={0}
            step="any"
            value={linea.precioUnitario}
            onChange={(e) =>
              setLinea({
                precioUnitario: e.target.value === '' ? 0 : Number(e.target.value),
              })
            }
          />
        </div>
      </div>

      {/* Optional discount section */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setShowDescuento((prev) => !prev)}
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          {showDescuento ? 'Quitar descuento' : '+ Agregar descuento'}
        </button>

        {showDescuento && (
          <div className="grid grid-cols-2 gap-4 rounded-md border border-dashed border-border p-3">
            <div className="space-y-1.5">
              <Label htmlFor={`desc-monto-${index}`}>Monto descuento</Label>
              <Input
                id={`desc-monto-${index}`}
                type="number"
                min={0}
                step="any"
                value={linea.descuentoMonto}
                onChange={(e) =>
                  setLinea({
                    descuentoMonto: e.target.value === '' ? 0 : Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`desc-razon-${index}`}>Razón del descuento</Label>
              <Input
                id={`desc-razon-${index}`}
                type="text"
                value={linea.descuentoRazon}
                onChange={(e) => setLinea({ descuentoRazon: e.target.value })}
                placeholder="Ej: Descuento especial"
              />
            </div>
          </div>
        )}
      </div>

      {/* Exoneración selector (only when client has vigent exoneraciones) */}
      {exoneracionesVigentes.length > 0 && (
        <div className="space-y-1.5">
          <Label>Exoneración</Label>
          <SelectorExoneracion
            exoneraciones={exoneracionesVigentes}
            value={linea.exoneracionId}
            onChange={(id) => setLinea({ exoneracionId: id })}
          />
        </div>
      )}

      {/* Line subtotal */}
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-sm text-muted-foreground">Subtotal línea</span>
        <MontoDisplay monto={subtotal} moneda={moneda} />
      </div>
    </div>
  );
}
