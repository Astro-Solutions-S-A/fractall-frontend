import { redirect } from 'next/navigation';
import { obtenerTokenSeleccionTenant } from '@/lib/sesion';
import { obtenerMisEmpresas } from '@/lib/api/perfil';
import SeleccionarTenantForm from './form';

export default async function SeleccionarTenantPage() {
  const token = await obtenerTokenSeleccionTenant();
  if (!token) redirect('/login');

  const empresas = await obtenerMisEmpresas(token);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-tinta">Seleccionar empresa</h1>
        <p className="text-sm text-grafito">Tu cuenta está asociada a varias empresas. Elige con cuál continuar.</p>
      </div>
      <SeleccionarTenantForm empresas={empresas} />
    </div>
  );
}
