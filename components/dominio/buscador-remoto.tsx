'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useDebounce } from '@/lib/hooks/use-debounce';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface BuscadorRemotoProps<T> {
  queryKey: string;
  buscar: (query: string, signal?: AbortSignal) => Promise<T[]>;
  renderResultado: (item: T) => React.ReactNode;
  obtenerEtiqueta: (item: T) => string;
  onSeleccionar: (item: T) => void;
  placeholder: string;
  mensajeSinResultados?: string;
  debounceMs?: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function BuscadorRemoto<T>({
  queryKey,
  buscar,
  renderResultado,
  obtenerEtiqueta,
  onSeleccionar,
  placeholder,
  mensajeSinResultados = 'No se encontraron resultados.',
  debounceMs = 350,
}: BuscadorRemotoProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [etiquetaSeleccionada, setEtiquetaSeleccionada] = React.useState<string | null>(null);

  const debouncedQuery = useDebounce(query, debounceMs);

  // Sin query todavía: al abrir, mostramos igual una lista rápida (el backend
  // devuelve los primeros resultados del tenant) — el usuario no siempre
  // recuerda el nombre exacto del cliente/producto que busca.
  const { data, isFetching, isError, error } = useQuery<T[], Error>({
    queryKey: [queryKey, debouncedQuery],
    queryFn: ({ signal }) => buscar(debouncedQuery, signal),
    enabled: open,
    staleTime: 60_000,
    retry: false,
  });

  const resultados: T[] = data ?? [];

  function handleSelect(item: T) {
    const etiqueta = obtenerEtiqueta(item);
    setEtiquetaSeleccionada(etiqueta);
    onSeleccionar(item);
    setOpen(false);
    setQuery('');
  }

  function handleCambiar() {
    setEtiquetaSeleccionada(null);
    setQuery('');
    setOpen(true);
  }

  if (etiquetaSeleccionada) {
    return (
      <div className="flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm">
        <span className="text-foreground">{etiquetaSeleccionada}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleCambiar}
          className="ml-2 h-auto py-0 text-xs"
        >
          Cambiar
        </Button>
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn('w-full justify-between font-normal', 'text-muted-foreground')}
        >
          {placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Buscar..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {/* Loading */}
            {isFetching && (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Buscando...
              </div>
            )}

            {/* Error state — DISTINCT from "sin resultados" */}
            {!isFetching && isError && (
              <CommandEmpty>
                {error?.name === 'ErrorSinPermiso'
                  ? error.message
                  : 'Error al buscar. Intentá de nuevo.'}
              </CommandEmpty>
            )}

            {/* Sin resultados — DISTINCT from error */}
            {!isFetching && !isError && resultados.length === 0 && (
              <CommandEmpty>{mensajeSinResultados}</CommandEmpty>
            )}

            {/* Results — con query vacía, esto ya es la "lista rápida" inicial */}
            {!isFetching && !isError && resultados.length > 0 && (
              <CommandGroup>
                {resultados.map((item, index) => (
                  <CommandItem
                    key={index}
                    value={obtenerEtiqueta(item)}
                    onSelect={() => handleSelect(item)}
                  >
                    <Check className="mr-2 h-4 w-4 opacity-0" />
                    {renderResultado(item)}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
