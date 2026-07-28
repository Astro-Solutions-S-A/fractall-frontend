'use client';
import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/button';
import { accionSeleccionarTenant } from './actions';
import type { ErrorFormulario } from '@/app/(auth)/login/actions';
import type { EmpresaResumen } from '@/lib/api/perfil';
import { cn } from '@/lib/utils';

export default function SeleccionarTenantForm({ empresas }: { empresas: EmpresaResumen[] }) {
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState<string>('');
  const [error, formAction, isPending] = useActionState<ErrorFormulario | null, FormData>(
    accionSeleccionarTenant,
    null
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        {empresas.map((e) => (
          <label
            key={e.empresaId}
            className={cn(
              'flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors',
              empresaSeleccionada === e.empresaId
                ? 'border-cosecha bg-cosecha/5'
                : 'border-arena hover:border-grafito'
            )}
          >
            <input
              type="radio"
              name="empresaId"
              value={e.empresaId}
              checked={empresaSeleccionada === e.empresaId}
              onChange={() => setEmpresaSeleccionada(e.empresaId)}
              className="accent-cosecha"
            />
            <span className="text-sm font-medium text-tinta">
              {e.nombreComercial ?? e.razonSocial}
            </span>
          </label>
        ))}
      </div>

      {error && <p className="text-sm text-estado-rechazado">{error.mensaje}</p>}

      <Button type="submit" className="w-full" disabled={isPending || !empresaSeleccionada}>
        {isPending ? 'Ingresando...' : 'Continuar'}
      </Button>
    </form>
  );
}
