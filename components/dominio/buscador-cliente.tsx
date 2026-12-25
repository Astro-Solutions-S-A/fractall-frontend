'use client';

import * as React from 'react';
import { ErrorSinPermiso, esSinPermiso } from '@/lib/api/sin-permiso';

import type { ClienteResponse } from '@/lib/api/clientes';
import { BuscadorRemoto } from '@/components/dominio/buscador-remoto';

// ---------------------------------------------------------------------------
// Fetcher — calls the BFF Route Handler
// ---------------------------------------------------------------------------

async function buscarCliente(q: string): Promise<ClienteResponse[]> {
  const params = new URLSearchParams({ q, limit: '10' });
  const res = await fetch(`/api/catalogo/clientes?${params.toString()}`);

  if (esSinPermiso(res)) throw new ErrorSinPermiso();
  if (!res.ok) {
    throw new Error(`Error en búsqueda de clientes: ${res.status}`);
  }

  const body = (await res.json()) as { items: ClienteResponse[]; nextCursor: string | null };
  return body.items;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface BuscadorClienteProps {
  onSeleccionar: (cliente: ClienteResponse) => void;
  placeholder?: string;
  mensajeSinResultados?: string;
}

// ---------------------------------------------------------------------------
// Thin wrapper over BuscadorRemoto<ClienteResponse>
// ---------------------------------------------------------------------------

export function BuscadorCliente({
  onSeleccionar,
  placeholder = 'Buscar cliente...',
  mensajeSinResultados = 'No se encontraron clientes.',
}: BuscadorClienteProps) {
  return (
    <BuscadorRemoto<ClienteResponse>
      queryKey="clientes"
      buscar={buscarCliente}
      renderResultado={(c) => (
        <span className="flex flex-col">
          <span className="font-medium">{c.nombre}</span>
          <span className="text-xs text-muted-foreground">
            {c.tipoIdentificacion} {c.numeroIdentificacion}
          </span>
        </span>
      )}
      obtenerEtiqueta={(c) => c.nombre}
      onSeleccionar={onSeleccionar}
      placeholder={placeholder}
      mensajeSinResultados={mensajeSinResultados}
    />
  );
}
