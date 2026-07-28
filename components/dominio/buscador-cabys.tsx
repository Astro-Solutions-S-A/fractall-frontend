'use client';

import * as React from 'react';

import { buscarCabys } from '@/lib/api/cabys-buscar';
import type { CabysResultado } from '@/lib/api/productos';
import { BuscadorRemoto } from '@/components/dominio/buscador-remoto';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BuscadorCabysProps {
  onSeleccion: (r: { codigo: string; descripcion: string; impuesto: number }) => void;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Thin wrapper over BuscadorRemoto<CabysResultado>
// ---------------------------------------------------------------------------

export function BuscadorCabys({
  onSeleccion,
  placeholder = 'Buscar código CABYS...',
  disabled = false,
}: BuscadorCabysProps) {
  function handleSeleccionar(item: CabysResultado) {
    onSeleccion({
      codigo: item.codigo,
      descripcion: item.descripcion,
      impuesto: item.impuesto,
    });
  }

  return (
    <BuscadorRemoto<CabysResultado>
      queryKey="cabys"
      buscar={buscarCabys}
      renderResultado={(r) => (
        <span>
          {r.codigoFormateado} — {r.descripcion}{' '}
          <span className="text-muted-foreground">({r.impuesto}%)</span>
        </span>
      )}
      obtenerEtiqueta={(r) => `${r.codigo} – ${r.descripcion}`}
      onSeleccionar={handleSeleccionar}
      placeholder={placeholder}
      mensajeSinResultados="No se encontraron códigos CABYS para esta búsqueda."
      debounceMs={350}
    />
  );
}
