'use client';
// ADVERTENCIA: esto controla SOLO visibilidad de UI, no autorización real.
// El backend valida permisos en cada request independientemente de este componente.
import { useSesion } from '@/components/providers/sesion-provider';

export function ConPermiso({
  codigo,
  children,
}: {
  codigo: string;
  children: React.ReactNode;
}) {
  const { perfil } = useSesion();
  if (!perfil.permisos.includes(codigo)) return null;
  return <>{children}</>;
}
