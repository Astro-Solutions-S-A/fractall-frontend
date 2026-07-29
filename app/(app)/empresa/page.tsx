import { obtenerEmpresa } from '@/lib/api/empresa';
import type { AmbienteHacienda } from '@/lib/api/empresa';
import { BadgeEstadoEmpresa } from './badge-estado-empresa';
import { FormularioDatosFiscales } from './formulario-datos-fiscales';
import { UploadCertificado } from './upload-certificado';
import { FormularioCredenciales } from './formulario-credenciales';
import { SelectorAmbiente } from './selector-ambiente';

export default async function EmpresaPage() {
  const empresa = await obtenerEmpresa();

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
        <FormularioDatosFiscales empresa={empresa} />
      </section>

      {!esEstadoAdministrativo && (
        <>
          <div className="border-t border-arena" />

          <section className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-tinta">Certificado digital</h2>
              <p className="text-sm text-grafito mt-1">
                Cargue el archivo .p12 de su firma digital. El estado de su empresa se actualizará automáticamente.
              </p>
            </div>
            <UploadCertificado tieneCertificado={empresa.tieneCertificado} />
          </section>

          <div className="border-t border-arena" />

          <section className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-tinta">Ambiente de facturación</h2>
              <p className="text-sm text-grafito mt-1">
                Seleccione si opera en sandbox (pruebas) o producción.
              </p>
            </div>
            <SelectorAmbiente ambienteActual={empresa.ambienteHacienda as AmbienteHacienda | undefined} />
          </section>

          <div className="border-t border-arena" />

          <section className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-tinta">Credenciales de Hacienda</h2>
              <p className="text-sm text-grafito mt-1">
                Configure su acceso al ATV de Hacienda para el ambiente seleccionado.
              </p>
            </div>
            <FormularioCredenciales />
          </section>
        </>
      )}
    </div>
  );
}
