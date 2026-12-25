import { obtenerEmpresa, obtenerConsecutivos } from '@/lib/api/empresa';
import type { AmbienteHacienda } from '@/lib/api/empresa';
import { ConPermiso } from '@/components/con-permiso';
import { BadgeEstadoEmpresa } from './badge-estado-empresa';
import { FormularioDatosFiscales } from './formulario-datos-fiscales';
import { SeccionAmbiente } from './seccion-ambiente';

export default async function EmpresaPage() {
  const [empresa, consecutivos] = await Promise.all([obtenerEmpresa(), obtenerConsecutivos()]);

  if (!empresa) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-semibold text-tinta">Empresa</h1>
        <p className="text-sm text-grafito">
          No se pudieron cargar los datos de empresa. Intentá de nuevo en unos momentos.
        </p>
      </div>
    );
  }

  const esEstadoAdministrativo =
    empresa.status === 'SUSPENDIDA' || empresa.status === 'BAJA';

  return (
    <div className="space-y-10 max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-tinta">Empresa</h1>
        <BadgeEstadoEmpresa status={empresa.status} />
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-tinta">Datos fiscales</h2>
        <ConPermiso
          codigo="empresa.editar_configuracion"
          fallback={
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="text-grafito">Razón social</dt>
              <dd className="text-tinta">{empresa.razonSocial ?? '—'}</dd>
              <dt className="text-grafito">Identificación</dt>
              <dd className="text-tinta">{empresa.numeroIdentificacion ?? '—'}</dd>
              <dt className="text-grafito">Teléfono</dt>
              <dd className="text-tinta">{empresa.telefono ?? '—'}</dd>
              <dt className="text-grafito">Email</dt>
              <dd className="text-tinta">{empresa.email ?? '—'}</dd>
              <dd className="col-span-2 text-xs text-grafito pt-2">
                Solo lectura: su rol no permite editar los datos de la empresa.
              </dd>
            </dl>
          }
        >
          <FormularioDatosFiscales empresa={empresa} />
        </ConPermiso>
      </section>

      {!esEstadoAdministrativo && (
        <>
          <div className="border-t border-arena" />

          <SeccionAmbiente
            ambienteActivo={(empresa.ambienteHacienda as AmbienteHacienda | undefined) ?? 'SANDBOX'}
            certificadoPorAmbiente={empresa.certificadoPorAmbiente}
            credencialesPorAmbiente={empresa.credencialesPorAmbiente}
            consecutivos={consecutivos}
          />
        </>
      )}
    </div>
  );
}
