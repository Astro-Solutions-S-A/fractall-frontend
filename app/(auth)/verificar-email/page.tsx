import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/api/client';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function sp(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function VerificarEmailPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const token = sp(params.token);

  let exito = false;
  let mensaje = 'El enlace de verificación no es válido.';

  if (token) {
    const result = await apiRequest<{ mensaje: string }>({
      method: 'GET',
      path: `/auth/verificar-email?token=${encodeURIComponent(token)}`,
    });
    exito = result.ok;
    mensaje = result.ok ? result.data.mensaje : result.error.mensaje;
  }

  return (
    <div className="space-y-4 text-center">
      <h1 className="font-display text-2xl font-semibold text-tinta">
        {exito ? 'Correo verificado' : 'No pudimos verificar tu correo'}
      </h1>
      <p className={`text-sm ${exito ? 'text-estado-aceptado' : 'text-estado-rechazado'}`}>
        {mensaje}
      </p>
      <Button asChild variant="outline" className="w-full">
        <Link href="/login">Ir a iniciar sesión</Link>
      </Button>
    </div>
  );
}
