import { FormularioRestablecer } from './formulario-restablecer';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function sp(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function RestablecerPasswordPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const token = sp(params.token) ?? '';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-tinta">
          Restablecer contraseña
        </h1>
        <p className="text-sm text-grafito">Ingresá tu nueva contraseña para continuar.</p>
      </div>
      <FormularioRestablecer token={token} />
    </div>
  );
}
