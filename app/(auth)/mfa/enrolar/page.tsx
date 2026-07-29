import { redirect } from 'next/navigation';
import { obtenerTokenMfaPendiente } from '@/lib/sesion';
import { apiRequest } from '@/lib/api/client';
import type { MfaEnrolamientoResponse } from '@/lib/api/types.manual';
import { FormularioConfirmarEnrolamiento } from './formulario-confirmar';

export default async function MfaEnrolarPage() {
  const token = await obtenerTokenMfaPendiente();
  if (!token) redirect('/login');

  const result = await apiRequest<MfaEnrolamientoResponse>({
    method: 'POST',
    path: '/auth/mfa/enrolar',
    token,
  });

  if (!result.ok) redirect('/login');

  const { qrCodeBase64, otpauthUri, secretoManual } = result.data;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-tinta">
          Configurar verificación en dos pasos
        </h1>
        <p className="text-sm text-grafito">
          Escanea el código QR con tu aplicación autenticadora (Google Authenticator, Authy, etc.)
          y luego ingresa el código de 6 dígitos que te muestre.
        </p>
      </div>

      <div className="space-y-4">
        {qrCodeBase64 ? (
          <div className="flex justify-center">
            <img
              src={`data:image/png;base64,${qrCodeBase64}`}
              alt="Código QR de configuración"
              className="mx-auto"
            />
          </div>
        ) : otpauthUri ? (
          <p className="text-sm text-grafito">
            <a href={otpauthUri} className="underline">
              Abrir en aplicación autenticadora
            </a>
          </p>
        ) : null}

        {secretoManual && (
          <div className="space-y-1">
            <p className="text-sm text-grafito">
              Si no puedes escanear el QR, ingresa este código manualmente:
            </p>
            <p className="rounded bg-muted px-3 py-2 font-mono text-sm tracking-widest select-all">
              {secretoManual}
            </p>
          </div>
        )}
      </div>

      <FormularioConfirmarEnrolamiento />
    </div>
  );
}
