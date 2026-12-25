import { exigirPermiso } from '@/lib/api/permiso';

// Acceso por URL directa: exige factura.crear en el servidor (ADR-067).
export default async function Layout({ children }: { children: React.ReactNode }) {
  await exigirPermiso('factura.crear');
  return <>{children}</>;
}
