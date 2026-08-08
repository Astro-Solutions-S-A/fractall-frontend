'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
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
import type { UnidadMedida } from '@/lib/api/productos';

// ---------------------------------------------------------------------------
// Combobox local — la lista ya está en memoria, cmdk filtra sin red
// ---------------------------------------------------------------------------

export interface SelectorUnidadMedidaProps {
  unidades: UnidadMedida[];
  value?: string;
  onChange: (codigo: string) => void;
  placeholder?: string;
}

export function SelectorUnidadMedida({
  unidades,
  value,
  onChange,
  placeholder = 'Seleccioná una unidad',
}: SelectorUnidadMedidaProps) {
  const [open, setOpen] = React.useState(false);
  const seleccionada = unidades.find((u) => u.codigo === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-between font-normal',
            !seleccionada && 'text-muted-foreground'
          )}
        >
          {seleccionada ? `${seleccionada.codigo} — ${seleccionada.descripcion}` : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder="Filtrar unidad..." />
          <CommandList>
            <CommandEmpty>No se encontraron unidades.</CommandEmpty>
            <CommandGroup>
              {unidades.map((u) => (
                <CommandItem
                  key={u.codigo}
                  value={`${u.codigo} ${u.descripcion}`}
                  onSelect={() => {
                    onChange(u.codigo);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      u.codigo === value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {u.codigo} — {u.descripcion}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
