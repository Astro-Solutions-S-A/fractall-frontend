'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import type { AmbienteHacienda, ConsecutivosResponse, EstadoPorAmbiente } from '@/lib/api/empresa';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ConPermiso } from '@/components/con-permiso';
import { accionCambiarAmbiente } from './actions';
import { FormularioConfiguracionHacienda } from './formulario-configuracion-hacienda';
import { FormularioConsecutivos } from './formulario-consecutivos';

interface Props {
  ambienteActivo: AmbienteHacienda;
  certificadoPorAmbiente: EstadoPorAmbiente;
  credencialesPorAmbiente: EstadoPorAmbiente;
  consecutivos: ConsecutivosResponse | null;
}

export function SeccionAmbiente({
  ambienteActivo,
  certificadoPorAmbiente,
  credencialesPorAmbiente,
  consecutivos,
}: Props) {
  // Un solo selector para toda la página: el ambiente elegido acá gobierna certificado,
  // credenciales Y consecutivos — evita el desajuste de tener selectores de ambiente
  // desincronizados entre secciones.
  const [ambiente, setAmbiente] = useState<AmbienteHacienda>(ambienteActivo);
  const [isPendingActivar, setIsPendingActivar] = useState(false);
  const esAmbienteActivo = ambiente === ambienteActivo;

  async function handleActivarAmbiente() {
    setIsPendingActivar(true);
    try {
      const result = await accionCambiarAmbiente(ambiente);
      if (result && 'error' in result) {
        toast.error(result.error.mensaje);
      } else {
        toast.success(`Ambiente ${ambiente === 'SANDBOX' ? 'Sandbox' : 'Producción'} activado`);
      }
    } finally {
      setIsPendingActivar(false);
    }
  }

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-tinta">Configuración de Hacienda</h2>
          <p className="text-sm text-grafito mt-1">
            Elija el ambiente para ver y configurar su certificado digital, credenciales ATV y
            consecutivos, y actívelo para que las facturas se emitan ahí.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium leading-none">Ambiente</label>
          <div className="flex items-center gap-3">
            <Select value={ambiente} onValueChange={(v) => setAmbiente(v as AmbienteHacienda)}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SANDBOX">Sandbox</SelectItem>
                <SelectItem value="PRODUCCION">Producción</SelectItem>
              </SelectContent>
            </Select>

            {esAmbienteActivo ? (
              <span className="text-xs font-medium text-estado-aceptado">
                ● Es el ambiente activo — acá se emiten las facturas
              </span>
            ) : (
              <ConPermiso codigo="empresa.gestionar_ambiente_hacienda">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleActivarAmbiente}
                  disabled={isPendingActivar}
                >
                  {isPendingActivar ? 'Activando...' : 'Activar este ambiente'}
                </Button>
              </ConPermiso>
            )}
          </div>
          <p className="text-xs text-grafito">
            El certificado, las credenciales y los consecutivos de abajo son específicos del
            ambiente seleccionado.
          </p>
        </div>

        <ConPermiso
          codigo="empresa.gestionar_certificado"
          fallback={
            <p className="border-t border-arena pt-6 text-sm text-grafito">
              Su rol no permite gestionar el certificado digital ni las credenciales de Hacienda.
            </p>
          }
        >
          <FormularioConfiguracionHacienda
            ambiente={ambiente}
            certificadoPorAmbiente={certificadoPorAmbiente}
            credencialesPorAmbiente={credencialesPorAmbiente}
          />
        </ConPermiso>
      </section>

      {consecutivos && (
        <>
          <div className="border-t border-arena" />

          <section className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-tinta">Consecutivos</h2>
              <p className="text-sm text-grafito mt-1">
                Numeración actual de cada tipo de comprobante para el ambiente seleccionado arriba.
                Solo se puede subir el valor — usalo si el consecutivo interno quedó desincronizado
                con Hacienda.
              </p>
            </div>
            <ConPermiso
              codigo="empresa.gestionar_consecutivos"
              fallback={
                <p className="text-sm text-grafito">
                  Su rol no permite modificar los consecutivos.
                </p>
              }
            >
              <FormularioConsecutivos consecutivos={consecutivos} ambiente={ambiente} />
            </ConPermiso>
          </section>
        </>
      )}
    </div>
  );
}
