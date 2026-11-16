'use client';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowClockwise, CircleNotch } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { accionReenviar } from './actions';

export function BotonReenvio({ facturaId }: { facturaId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleReenviar() {
    startTransition(async () => {
      const resultado = await accionReenviar(facturaId);

      if (!resultado.ok) {
        toast.error(resultado.error ?? 'No se puede reenviar la factura en este momento.');
      } else if (resultado.estado === 'ERROR') {
        toast.warning(
          resultado.mensajeRespuesta ??
            'Hacienda no devolvió una respuesta clasificable. Intente reenviar de nuevo más tarde.'
        );
      } else {
        toast.success('Factura reenviada');
      }

      // Re-render the server component with the state returned by the backend.
      router.refresh();
    });
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleReenviar}
      disabled={isPending}
      className="border-estado-pendiente text-estado-pendiente hover:bg-estado-pendiente/10"
    >
      {isPending
        ? <CircleNotch size={16} className="mr-1.5 animate-spin" />
        : <ArrowClockwise size={16} className="mr-1.5" />}
      Reenviar factura
    </Button>
  );
}
