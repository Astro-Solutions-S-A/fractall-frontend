import { type NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';

export async function GET(req: NextRequest) {
  // BFF guard — verify session cookie exists before proxying
  const store = await cookies();
  const token = store.get('fractall_session')?.value;

  if (!token) {
    return new NextResponse(null, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const q = searchParams.get('q');

  if (!q) {
    return NextResponse.json(
      { items: [], nextCursor: null },
      { status: 400 }
    );
  }

  const backendParams = new URLSearchParams();
  backendParams.set('q', q);
  backendParams.set('activo', 'true');

  const limit = searchParams.get('limit');
  if (limit) {
    const limitInt = parseInt(limit, 10);
    if (!isNaN(limitInt)) backendParams.set('limit', String(limitInt));
  } else {
    backendParams.set('limit', '10');
  }

  const res = await fetchAutenticado(`/catalogo/productos?${backendParams.toString()}`);

  if (!res.ok) {
    return new NextResponse(null, { status: res.status });
  }

  const body: unknown = await res.json();

  return NextResponse.json(body);
}
