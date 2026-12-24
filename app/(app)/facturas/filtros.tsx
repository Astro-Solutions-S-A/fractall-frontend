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
  { value: 'ERROR', label: 'Error' },
];

// Códigos Hacienda (ver TIPO_COMPROBANTE_LABELS) — solo los que este backend emite.
const TIPOS_COMPROBANTE = [
  { value: '', label: 'Todos los documentos' },
  { value: '01', label: 'Factura Electrónica' },
  { value: '02', label: 'Nota de Débito' },
  { value: '03', label: 'Nota de Crédito' },
  { value: '04', label: 'Tiquete Electrónico' },
];

interface FiltrosProps {
  estado?: string;
  tipoComprobante?: string;
  desde?: string;
  hasta?: string;
}

export function FiltrosFactura({ estado, tipoComprobante, desde, hasta }: FiltrosProps) {
  const router = useRouter();
  const pathname = usePathname();

  function actualizarFiltro(clave: string, valor: string) {
    const params = new URLSearchParams();
    if (estado) params.set('estado', estado);
    if (tipoComprobante) params.set('tipoComprobante', tipoComprobante);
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
    <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
      <div className="space-y-1">
        <Label className="text-xs text-grafito">Estado</Label>
        <Select value={estado ?? '_all'} onValueChange={(v) => actualizarFiltro('estado', v === '_all' ? '' : v)}>
          <SelectTrigger className="h-8 w-full text-sm sm:w-[180px]">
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
        <Label className="text-xs text-grafito">Documento</Label>
        <Select
          value={tipoComprobante ?? '_all'}
          onValueChange={(v) => actualizarFiltro('tipoComprobante', v === '_all' ? '' : v)}
        >
          <SelectTrigger className="h-8 w-full text-sm sm:w-[180px]">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            {TIPOS_COMPROBANTE.map((t) => (
              <SelectItem key={t.value || '_all'} value={t.value || '_all'}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-grafito">Desde</Label>
        <Input
          type="date"
          className="h-8 w-full text-sm sm:w-36"
          value={desde ?? ''}
          onChange={(e) => actualizarFiltro('desde', e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-grafito">Hasta</Label>
        <Input
          type="date"
          className="h-8 w-full text-sm sm:w-36"
          value={hasta ?? ''}
          onChange={(e) => actualizarFiltro('hasta', e.target.value)}
        />
      </div>
    </div>
  );
}
