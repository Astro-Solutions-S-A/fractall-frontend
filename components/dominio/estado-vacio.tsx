import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ConPermiso } from '@/components/con-permiso';

interface EstadoVacioProps {
  mensaje: string;
  accion?: { texto: string; href: string };
  // Si se indica, la acción solo se muestra con ese permiso (cosmético, ADR-067).
  permisoAccion?: string;
}

export function EstadoVacio({ mensaje, accion, permisoAccion }: EstadoVacioProps) {
  const boton = accion && (
    <Button asChild variant="outline" size="sm">
      <Link href={accion.href}>{accion.texto}</Link>
    </Button>
  );
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
      <p className="text-grafito text-sm">{mensaje}</p>
      {permisoAccion ? <ConPermiso codigo={permisoAccion}>{boton}</ConPermiso> : boton}
    </div>
  );
}
