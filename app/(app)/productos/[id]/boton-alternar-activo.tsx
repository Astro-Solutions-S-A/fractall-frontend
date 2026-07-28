'use client';
import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { CircleNotch } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { accionAlternarActivo } from './actions';

interface BotonAlternarActivoProps {
  productoId: string;
  activoActual: boolean;
}

export function BotonAlternarActivo({ productoId, activoActual }: BotonAlternarActivoProps) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const resultado = await accionAlternarActivo(productoId, activoActual);

      if (!resultado.ok) {
        toast.error(resultado.error ?? 'No se pudo cambiar el estado del producto.');
        return;
      }

      toast.success(activoActual ? 'Producto desactivado' : 'Producto activado');
    });
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={isPending}
    >
      {isPending && <CircleNotch size={16} className="mr-1.5 animate-spin" />}
      {activoActual ? 'Desactivar producto' : 'Activar producto'}
    </Button>
  );
}
