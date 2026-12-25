import { type NextRequest } from 'next/server';
import { fetchAutenticado } from '@/lib/api/fetch';
import { respuestaErrorBff } from '@/lib/api/permiso';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const res = await fetchAutenticado(`/facturas/${id}/xml/respuesta`);

  if (!res.ok) {
    if (res.status === 403) return respuestaErrorBff(res);
    return new Response(null, { status: res.status });
  }

  return new Response(res.body, {
    headers: {
      'Content-Type': res.headers.get('Content-Type') ?? 'application/xml',
      'Content-Disposition': res.headers.get('Content-Disposition') ?? `attachment; filename="respuesta-${id}.xml"`,
    },
  });
}
