import { CheckCircle, XCircle, Clock } from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/utils';

type EmpresaStatus =
  | 'REGISTRADA'
  | 'DATOS_FISCALES_INCOMPLETOS'
  | 'CERTIFICADO_PENDIENTE'
  | 'CREDENCIALES_HACIENDA_PENDIENTES'
  | 'HABILITADA'
  | 'SUSPENDIDA'
  | 'BAJA';

interface Config {
  label: string;
  mensaje: string;
  Icon: React.ComponentType<{ size: number; weight: 'fill' }>;
  clases: string;
}

const CONFIG: Record<string, Config> = {
  REGISTRADA: {
    label: 'Pendiente',
    mensaje: 'Complete los datos fiscales para continuar',
    Icon: Clock,
    clases: 'border-estado-pendiente text-estado-pendiente bg-estado-pendiente/10',
  },
  DATOS_FISCALES_INCOMPLETOS: {
    label: 'Pendiente',
    mensaje: 'Complete los datos fiscales para continuar',
    Icon: Clock,
    clases: 'border-estado-pendiente text-estado-pendiente bg-estado-pendiente/10',
  },
  CERTIFICADO_PENDIENTE: {
    label: 'Pendiente',
    mensaje: 'Cargue su certificado digital',
    Icon: Clock,
    clases: 'border-estado-pendiente text-estado-pendiente bg-estado-pendiente/10',
  },
  CREDENCIALES_HACIENDA_PENDIENTES: {
    label: 'Pendiente',
    mensaje: 'Configure sus credenciales de Hacienda',
    Icon: Clock,
    clases: 'border-estado-pendiente text-estado-pendiente bg-estado-pendiente/10',
  },
  HABILITADA: {
    label: 'Habilitada',
    mensaje: 'Su empresa está lista para facturar',
    Icon: CheckCircle,
    clases: 'border-estado-aceptado text-estado-aceptado bg-estado-aceptado/10',
  },
  SUSPENDIDA: {
    label: 'Suspendida',
    mensaje: 'Esta empresa está suspendida',
    Icon: XCircle,
    clases: 'border-estado-rechazado text-estado-rechazado bg-estado-rechazado/10',
  },
  BAJA: {
    label: 'Baja',
    mensaje: 'Esta empresa ha sido dada de baja',
    Icon: XCircle,
    clases: 'border-estado-rechazado text-estado-rechazado bg-estado-rechazado/10',
  },
};

const FALLBACK: Config = CONFIG.REGISTRADA;

export function BadgeEstadoEmpresa({ status }: { status: string }) {
  const { label, mensaje, Icon, clases } = CONFIG[status as EmpresaStatus] ?? FALLBACK;

  return (
    <div className="flex flex-col items-end gap-1">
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
      <p className={cn('text-xs', clases.includes('rechazado') ? 'text-estado-rechazado' : clases.includes('aceptado') ? 'text-estado-aceptado' : 'text-estado-pendiente')}>
        {mensaje}
      </p>
    </div>
  );
}
