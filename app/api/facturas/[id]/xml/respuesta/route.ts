import { type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { obtenerBackendUrl } from '@/lib/env';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const store = await cookies();
  const token = store.get('fractall_session')?.value;

  if (!token) {
    return new Response(null, { status: 401 });
  }

  const res = await fetch(`${obtenerBackendUrl()}/facturas/${id}/xml/respuesta`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!res.ok) {
    return new Response(null, { status: res.status });
  }

  return new Response(res.body, {
    headers: {
      'Content-Type': res.headers.get('Content-Type') ?? 'application/xml',
      'Content-Disposition': res.headers.get('Content-Disposition') ?? `attachment; filename="respuesta-${id}.xml"`,
    },
  });
}
