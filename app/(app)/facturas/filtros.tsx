'use client';
import { useRouter, usePathname } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const ESTADOS = [
  { value: '', label: 'Todos los estados' },
  { value: 'GENERADO', label: 'Generado' },
  { value: 'FIRMADO', label: 'Firmado' },
  { value: 'ENVIADO', label: 'Enviado' },
  { value: 'ACEPTADO', label: 'Aceptado' },
  { value: 'RECHAZADO', label: 'Rechazado' },
];

interface FiltrosProps {
  estado?: string;
  desde?: string;
  hasta?: string;
}

export function FiltrosFactura({ estado, desde, hasta }: FiltrosProps) {
  const router = useRouter();
  const pathname = usePathname();

  function actualizarFiltro(clave: string, valor: string) {
    const params = new URLSearchParams();
    if (estado) params.set('estado', estado);
    if (desde) params.set('desde', desde);
    if (hasta) params.set('hasta', hasta);
    // Sobrescribir el filtro que cambió
    if (valor) {
      params.set(clave, valor);
    } else {
      params.delete(clave);
    }
    // Resetear cursor al cambiar filtros
    params.delete('cursors');
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="space-y-1 min-w-[180px]">
        <Label className="text-xs text-grafito">Estado</Label>
        <Select value={estado ?? '_all'} onValueChange={(v) => actualizarFiltro('estado', v === '_all' ? '' : v)}>
          <SelectTrigger className="h-8 text-sm">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            {ESTADOS.map((e) => (
              <SelectItem key={e.value || '_all'} value={e.value || '_all'}>
                {e.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-grafito">Desde</Label>
        <Input
          type="date"
          className="h-8 text-sm w-36"
          value={desde ?? ''}
          onChange={(e) => actualizarFiltro('desde', e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-grafito">Hasta</Label>
        <Input
          type="date"
          className="h-8 text-sm w-36"
          value={hasta ?? ''}
          onChange={(e) => actualizarFiltro('hasta', e.target.value)}
        />
      </div>
    </div>
  );
}
