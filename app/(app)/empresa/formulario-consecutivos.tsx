'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import type { AmbienteHacienda, ConsecutivosResponse, TipoComprobante } from '@/lib/api/empresa';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { accionFijarConsecutivo } from './actions';

interface Props {
  consecutivos: ConsecutivosResponse;
  ambiente: AmbienteHacienda;
}

const CLAVE_POR_AMBIENTE: Record<AmbienteHacienda, keyof ConsecutivosResponse> = {
  SANDBOX: 'sandbox',
  PRODUCCION: 'produccion',
};

type ClaveTipoComprobante = keyof ConsecutivosResponse['sandbox'];

const TIPOS: { clave: ClaveTipoComprobante; codigo: TipoComprobante; label: string }[] = [
  { clave: 'facturaElectronica', codigo: '01', label: 'Factura Electrónica' },
  { clave: 'notaDebito', codigo: '02', label: 'Nota de Débito' },
  { clave: 'notaCredito', codigo: '03', label: 'Nota de Crédito' },
  { clave: 'tiquete', codigo: '04', label: 'Tiquete Electrónico' },
];

export function FormularioConsecutivos({ consecutivos, ambiente }: Props) {
  const valoresAmbiente = consecutivos[CLAVE_POR_AMBIENTE[ambiente]];

  return (
    <div className="rounded-md border border-arena divide-y divide-arena">
      {TIPOS.map((tipo) => (
        <FilaConsecutivo
          key={tipo.codigo}
          ambiente={ambiente}
          tipoComprobante={tipo.codigo}
          label={tipo.label}
          valorActual={valoresAmbiente[tipo.clave]}
        />
      ))}
    </div>
  );
}

interface FilaProps {
  ambiente: AmbienteHacienda;
  tipoComprobante: TipoComprobante;
  label: string;
  valorActual: number;
}

function FilaConsecutivo({ ambiente, tipoComprobante, label, valorActual }: FilaProps) {
  const [nuevoValor, setNuevoValor] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    const valor = Number(nuevoValor);
    if (!nuevoValor || !Number.isInteger(valor) || valor <= valorActual) {
      setError(`Ingresá un número entero mayor a ${valorActual}`);
      return;
    }
    setError(null);
    setIsPending(true);
    try {
      const result = await accionFijarConsecutivo({ ambiente, tipoComprobante, nuevoValor: valor });
      if (result && 'error' in result) {
        setError(result.error.mensaje);
      } else {
        setNuevoValor('');
        toast.success(`Consecutivo de ${label} actualizado a ${valor}`);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="p-3 space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-tinta">{label}</p>
          <p className="text-xs text-grafito">Consecutivo actual: {valorActual}</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={valorActual + 1}
            value={nuevoValor}
            onChange={(e) => setNuevoValor(e.target.value)}
            placeholder="Nuevo valor"
            className="w-28"
          />
          <Button type="button" size="sm" onClick={handleSubmit} disabled={isPending}>
            {isPending ? 'Guardando...' : 'Actualizar'}
          </Button>
        </div>
      </div>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
