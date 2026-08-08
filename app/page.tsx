import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default async function LandingPage() {
  const store = await cookies();
  if (store.has('fractall_session') || store.has('fractall_refresh')) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-papel flex flex-col">
      <header className="px-lateral md:px-8 py-6 flex items-center justify-between">
        <span className="font-display text-lg font-semibold text-tinta tracking-tight">
          FRACTALL
        </span>
        <Button asChild variant="outline" size="sm">
          <Link href="/login">Iniciar sesión</Link>
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-lg space-y-8">
          <div className="space-y-4">
            <h1 className="font-display text-3xl font-semibold text-tinta leading-tight">
              Facturación electrónica para Costa Rica
            </h1>
            <p className="text-base text-grafito">
              Emitir comprobantes electrónicos ante Hacienda, sin complicaciones.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="bg-cosecha hover:bg-cosecha/90 text-white px-8">
              <Link href="/registro">Crear cuenta gratis</Link>
            </Button>
            <Button asChild variant="outline" className="px-8">
              <Link href="/login">Iniciar sesión</Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="px-lateral md:px-8 py-6 text-center text-sm text-grafito/60">
        © {new Date().getFullYear()} FRACTALL
      </footer>
    </div>
  );
}
