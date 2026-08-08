import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ codigo: string }> }
) {
  // BFF guard — verify session cookie exists before proxying
  const store = await cookies();
  const token = store.get('fractall_session')?.value;

  if (!token) {
    return new NextResponse(null, { status: 401 });
  }

  const { codigo } = await params;

  const res = await fetchAutenticado(
    `/catalogo/ubicacion/provincias/${encodeURIComponent(codigo)}/cantones`
  );

  if (!res.ok) {
    return new NextResponse(null, { status: res.status });
  }

  const body: unknown = await res.json();

  return NextResponse.json(body);
}
