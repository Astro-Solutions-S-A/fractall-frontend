import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface EstadoVacioProps {
  mensaje: string;
  accion?: { texto: string; href: string };
}

export function EstadoVacio({ mensaje, accion }: EstadoVacioProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
      <p className="text-grafito text-sm">{mensaje}</p>
      {accion && (
        <Button asChild variant="outline" size="sm">
          <Link href={accion.href}>{accion.texto}</Link>
        </Button>
      )}
    </div>
  );
}
