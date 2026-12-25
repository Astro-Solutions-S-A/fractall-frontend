import { exigirPermiso } from '@/lib/api/permiso';
import { FormularioNuevo } from './formulario-nuevo';

export default async function NuevoClientePage() {
  await exigirPermiso('cliente.crear');
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-tinta">Nuevo cliente</h1>
      <FormularioNuevo />
    </div>
  );
}
