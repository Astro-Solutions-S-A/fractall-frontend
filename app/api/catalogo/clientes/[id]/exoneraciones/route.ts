import { type NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';
import { respuestaErrorBff } from '@/lib/api/permiso';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // BFF guard — verify session cookie exists before proxying
  const store = await cookies();
  const tieneSesion = store.has('fractall_session') || store.has('fractall_refresh');

  if (!tieneSesion) {
    return new NextResponse(null, { status: 401 });
  }

  const { id } = await params;

  const { searchParams } = req.nextUrl;
  const backendParams = new URLSearchParams();
  const soloVigentes = searchParams.get('soloVigentes');
  if (soloVigentes) backendParams.set('soloVigentes', soloVigentes);

  const query = backendParams.toString();
  const res = await fetchAutenticado(
    `/catalogo/clientes/${id}/exoneraciones${query ? `?${query}` : ''}`
  );

  if (!res.ok) {
    return respuestaErrorBff(res);
  }

  const body: unknown = await res.json();
  return NextResponse.json(body);
}
