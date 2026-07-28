'use client';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { accionDesactivarExoneracion } from './actions';

interface BotonDesactivarProps {
  exoneracionId: string;
  clienteId: string;
}

export function BotonDesactivar({ exoneracionId, clienteId }: BotonDesactivarProps) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm('¿Desactivar esta exoneración? Esta acción no se puede deshacer.')) {
      return;
    }

    startTransition(async () => {
      const resultado = await accionDesactivarExoneracion(exoneracionId, clienteId);
      if (resultado.ok) {
        toast.success('Exoneración desactivada');
      } else {
        toast.error(resultado.error ?? 'Error al desactivar la exoneración');
      }
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleClick}
      className="text-destructive hover:text-destructive"
    >
      {isPending ? 'Desactivando...' : 'Desactivar'}
    </Button>
  );
}
