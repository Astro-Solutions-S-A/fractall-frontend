'use client';

import * as React from 'react';
import { ErrorSinPermiso, esSinPermiso } from '@/lib/api/sin-permiso';

import type { ProductoResponse } from '@/lib/api/productos';
import { BuscadorRemoto } from '@/components/dominio/buscador-remoto';

// ---------------------------------------------------------------------------
// Fetcher — calls the BFF Route Handler
// ---------------------------------------------------------------------------

async function buscarProducto(q: string): Promise<ProductoResponse[]> {
  const params = new URLSearchParams({ q, limit: '10' });
  const res = await fetch(`/api/catalogo/productos?${params.toString()}`);

  if (esSinPermiso(res)) throw new ErrorSinPermiso();
  if (!res.ok) {
    throw new Error(`Error en búsqueda de productos: ${res.status}`);
  }

  const body = (await res.json()) as { items: ProductoResponse[]; nextCursor: string | null };
  return body.items;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface BuscadorProductoProps {
  onSeleccionar: (producto: ProductoResponse) => void;
  placeholder?: string;
  mensajeSinResultados?: string;
}

// ---------------------------------------------------------------------------
// Thin wrapper over BuscadorRemoto<ProductoResponse>
// ---------------------------------------------------------------------------

export function BuscadorProducto({
  onSeleccionar,
  placeholder = 'Buscar producto...',
  mensajeSinResultados = 'No se encontraron productos.',
}: BuscadorProductoProps) {
  return (
    <BuscadorRemoto<ProductoResponse>
      queryKey="productos"
      buscar={buscarProducto}
      renderResultado={(p) => (
        <span className="flex flex-col">
          <span className="font-medium">{p.descripcion}</span>
          <span className="text-xs text-muted-foreground">
            {p.codigoCabys} — ₡{p.precioVenta.toFixed(2)}
          </span>
        </span>
      )}
      obtenerEtiqueta={(p) => p.descripcion}
      onSeleccionar={onSeleccionar}
      placeholder={placeholder}
      mensajeSinResultados={mensajeSinResultados}
    />
  );
}
