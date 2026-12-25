import { type NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';
import { respuestaErrorBff } from '@/lib/api/permiso';

export async function GET(req: NextRequest) {
  // BFF guard — verify session cookie exists before proxying
  const store = await cookies();
  const tieneSesion = store.has('fractall_session') || store.has('fractall_refresh');

  if (!tieneSesion) {
    return new NextResponse(null, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const q = searchParams.get('q');

  const backendParams = new URLSearchParams();
  if (q) backendParams.set('q', q);
  backendParams.set('activo', 'true');

  const limit = searchParams.get('limit');
  if (limit) {
    const limitInt = parseInt(limit, 10);
    if (!isNaN(limitInt)) backendParams.set('limit', String(limitInt));
  } else {
    backendParams.set('limit', q ? '10' : '5');
  }

  const res = await fetchAutenticado(`/catalogo/productos?${backendParams.toString()}`);

  if (!res.ok) {
    return respuestaErrorBff(res);
  }

  const body: unknown = await res.json();

  return NextResponse.json(body);
}
