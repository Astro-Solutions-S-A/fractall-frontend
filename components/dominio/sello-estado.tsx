import { CheckCircle, XCircle, Clock, FileDashed, WarningCircle } from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/utils';

import type { EstadoFactura } from '@/lib/api/facturas';

const CONFIG: Record<EstadoFactura, {
  label: string;
  Icon: React.ComponentType<{ size: number; weight: 'fill' }>;
  clases: string;
}> = {
  ACEPTADO: { label: 'Aceptado', Icon: CheckCircle, clases: 'border-estado-aceptado text-estado-aceptado bg-estado-aceptado/10' },
  RECHAZADO: { label: 'Rechazado', Icon: XCircle, clases: 'border-estado-rechazado text-estado-rechazado bg-estado-rechazado/10' },
  ENVIADO:   { label: 'Enviado',   Icon: Clock,       clases: 'border-estado-pendiente text-estado-pendiente bg-estado-pendiente/10' },
  ERROR:     { label: 'Error',     Icon: WarningCircle, clases: 'border-estado-errorComunicacion text-estado-errorComunicacion bg-estado-errorComunicacion/10' },
  FIRMADO:   { label: 'Firmado',   Icon: FileDashed,  clases: 'border-grafito text-grafito bg-grafito/10' },
  GENERADO:  { label: 'Generado',  Icon: FileDashed,  clases: 'border-grafito text-grafito bg-grafito/10' },
};

export function SelloEstado({ estado }: { estado: EstadoFactura }) {
  const { label, Icon, clases } = CONFIG[estado] ?? CONFIG.GENERADO;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium',
        'border-2 border-dotted rounded-sello',
        clases
      )}
    >
      <Icon size={12} weight="fill" />
      {label}
    </span>
  );
}
