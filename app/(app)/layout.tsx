import { redirect } from 'next/navigation';
import { obtenerTokenSesion } from '@/lib/sesion';
import { refrescarSesion } from '@/lib/api/fetch';
import { obtenerPerfil, obtenerMisEmpresas } from '@/lib/api/perfil';
import { SesionProvider } from '@/components/providers/sesion-provider';
import { RefrescarPerfil } from '@/components/providers/refrescar-perfil';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { Providers } from '@/app/providers';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  let accessToken: string | null | undefined = await obtenerTokenSesion();

  if (!accessToken) {
    // Access token ausente (cookie de 15 min expirada) — intentar refresh con
    // fractall_refresh antes de redirigir. El middleware ya garantizó que si
    // llegamos aquí existe fractall_refresh (ver middleware.ts).
    accessToken = await refrescarSesion();
  }

  if (!accessToken) {
    redirect('/login');
  }

  const perfil = await obtenerPerfil(accessToken);

  if (!perfil) {
    // Cookie presente pero inválida — redirige a login
    redirect('/login');
  }

  const empresas = await obtenerMisEmpresas(accessToken);

  return (
    <Providers>
      <SesionProvider perfil={perfil} empresas={empresas}>
        <RefrescarPerfil />
        <div className="min-h-screen bg-papel flex">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <Topbar />
            <main className="flex-1 px-lateral py-6 md:px-6">{children}</main>
          </div>
        </div>
      </SesionProvider>
    </Providers>
  );
}
