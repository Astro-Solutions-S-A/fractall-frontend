import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';

export async function GET() {
  // BFF guard — verify session cookie exists before proxying
  const store = await cookies();
  const tieneSesion = store.has('fractall_session') || store.has('fractall_refresh');

  if (!tieneSesion) {
    return new NextResponse(null, { status: 401 });
  }

  const res = await fetchAutenticado('/catalogo/ubicacion/provincias');

  if (!res.ok) {
    return new NextResponse(null, { status: res.status });
  }

  const body: unknown = await res.json();

  return NextResponse.json(body);
}
