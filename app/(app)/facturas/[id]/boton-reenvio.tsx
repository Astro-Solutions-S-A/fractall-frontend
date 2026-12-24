'use client';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowClockwise, CircleNotch } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { accionReenviar } from './actions';
import { avisoReenvio, MENSAJE_REENVIO_FALLIDO } from '@/lib/estado-hacienda';

interface BotonReenvioProps {
  facturaId: string;
  /** reenviar_secundario (ERROR_RECEPCION): estilo outline neutro, no el color de acción. */
  secundario?: boolean;
}

export function BotonReenvio({ facturaId, secundario = false }: BotonReenvioProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleReenviar() {
    startTransition(async () => {
      const resultado = await accionReenviar(facturaId);

      if (!resultado.ok || !resultado.estado) {
        toast.error(resultado.error ?? MENSAJE_REENVIO_FALLIDO);
      } else {
        const aviso = avisoReenvio(
          resultado.estado,
          resultado.ultimoResultadoConsulta ?? null,
          resultado.intentosEnvio ?? null,
        );
        if (aviso.tipo === 'exito') toast.success(aviso.texto);
        else if (aviso.tipo === 'info') toast.info(aviso.texto);
        else if (aviso.tipo === 'advertencia') toast.warning(aviso.texto);
        else toast.error(aviso.texto);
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
      className={
        secundario
          ? 'border-arena text-grafito hover:bg-lino'
          : 'border-estado-pendiente text-estado-pendiente hover:bg-estado-pendiente/10'
      }
    >
      {isPending
        ? <CircleNotch size={16} className="mr-1.5 animate-spin" />
        : <ArrowClockwise size={16} className="mr-1.5" />}
      Reenviar factura
    </Button>
  );
}
