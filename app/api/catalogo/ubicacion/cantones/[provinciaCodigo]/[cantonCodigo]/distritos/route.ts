import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ provinciaCodigo: string; cantonCodigo: string }> }
) {
  // BFF guard — verify session cookie exists before proxying
  const store = await cookies();
  const tieneSesion = store.has('fractall_session') || store.has('fractall_refresh');

  if (!tieneSesion) {
    return new NextResponse(null, { status: 401 });
  }

  const { provinciaCodigo, cantonCodigo } = await params;

  const res = await fetchAutenticado(
    `/catalogo/ubicacion/cantones/${encodeURIComponent(provinciaCodigo)}/${encodeURIComponent(cantonCodigo)}/distritos`
  );

  if (!res.ok) {
    return new NextResponse(null, { status: res.status });
  }

  const body: unknown = await res.json();

  return NextResponse.json(body);
}
