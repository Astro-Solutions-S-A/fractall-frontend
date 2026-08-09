import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';

interface TipoCambioDolarRespuesta {
  venta?: { valor?: number; fecha?: string };
  compra?: { valor?: number; fecha?: string };
}

export async function GET() {
  // BFF guard — verify session cookie exists before proxying
  const store = await cookies();
  const tieneSesion = store.has('fractall_session') || store.has('fractall_refresh');

  if (!tieneSesion) {
    return new NextResponse(null, { status: 401 });
  }

  const res = await fetchAutenticado('/catalogo/tipo-cambio/dolar');

  if (!res.ok) {
    return NextResponse.json({ error: 'No disponible' }, { status: res.status });
  }

  const body: TipoCambioDolarRespuesta = await res.json();
  const valor = body?.venta?.valor;

  if (typeof valor !== 'number') {
    return NextResponse.json({ error: 'Formato inesperado' }, { status: 502 });
  }

  return NextResponse.json({ valor, fecha: body.venta?.fecha });
}
