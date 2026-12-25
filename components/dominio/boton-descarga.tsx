'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FilePdf, FileCode, CircleNotch } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { MENSAJE_SIN_PERMISO, esSinPermiso } from '@/lib/api/sin-permiso';

interface BotonDescargaProps {
  facturaId: string;
  tipo: 'pdf' | 'xml-factura' | 'xml-respuesta';
  etiqueta: string;
}

const RUTAS = {
  'pdf':           (id: string) => `/api/facturas/${id}/pdf`,
  'xml-factura':   (id: string) => `/api/facturas/${id}/xml/factura`,
  'xml-respuesta': (id: string) => `/api/facturas/${id}/xml/respuesta`,
};

export function BotonDescarga({ facturaId, tipo, etiqueta }: BotonDescargaProps) {
  const [descargando, setDescargando] = useState(false);

  async function descargar() {
    setDescargando(true);
    try {
      const res = await fetch(RUTAS[tipo](facturaId));
      if (esSinPermiso(res)) {
        const body = await res.json().catch(() => null);
        toast.error(typeof body?.mensaje === 'string' ? body.mensaje : MENSAJE_SIN_PERMISO);
        return;
      }
      if (!res.ok) {
        toast.error('No se pudo descargar el documento. Intente de nuevo.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const disposition = res.headers.get('Content-Disposition') ?? '';
      const match = disposition.match(/filename="(.+)"/);
      a.download = match?.[1] ?? `factura-${facturaId}.${tipo === 'pdf' ? 'pdf' : 'xml'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Error de red al intentar descargar.');
    } finally {
      setDescargando(false);
    }
  }

  const Icon = tipo === 'pdf' ? FilePdf : FileCode;

  return (
    <Button variant="outline" size="sm" onClick={descargar} disabled={descargando}>
      {descargando
        ? <CircleNotch size={16} className="mr-1.5 animate-spin" />
        : <Icon size={16} className="mr-1.5" />}
      {etiqueta}
    </Button>
  );
}
