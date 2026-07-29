'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import type { AmbienteHacienda } from '@/lib/api/empresa';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { accionCambiarAmbiente } from './actions';

interface SelectorAmbienteProps {
  ambienteActual?: AmbienteHacienda;
}

export function SelectorAmbiente({ ambienteActual }: SelectorAmbienteProps) {
  const [ambiente, setAmbiente] = useState<AmbienteHacienda>(
    ambienteActual ?? 'SANDBOX'
  );
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsPending(true);
    setError(null);
    try {
      const result = await accionCambiarAmbiente(ambiente);
      if (result && 'error' in result) {
        setError(result.error.mensaje);
      } else {
        toast.success('Ambiente actualizado');
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium leading-none">Ambiente activo</label>
        <Select
          value={ambiente}
          onValueChange={(v) => setAmbiente(v as AmbienteHacienda)}
        >
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="SANDBOX">Sandbox</SelectItem>
            <SelectItem value="PRODUCCION">Producción</SelectItem>
          </SelectContent>
        </Select>
        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      </div>
      <Button type="submit" variant="outline" disabled={isPending}>
        {isPending ? 'Guardando...' : 'Cambiar'}
      </Button>
    </form>
  );
}
