import { NextResponse } from 'next/server';

const HACIENDA_TC_URL = 'https://api.hacienda.go.cr/indicadores/tc/dolar';

export async function GET() {
  try {
    const res = await fetch(HACIENDA_TC_URL, {
      next: { revalidate: 3600 }, // cache 1 hour — rate changes once per day
    });

    if (!res.ok) {
      return NextResponse.json({ error: 'No disponible' }, { status: 502 });
    }

    const data = await res.json() as {
      venta?: { valor?: number; fecha?: string };
      compra?: { valor?: number; fecha?: string };
    };

    const valor = data?.venta?.valor;
    if (typeof valor !== 'number') {
      return NextResponse.json({ error: 'Formato inesperado' }, { status: 502 });
    }

    return NextResponse.json({ valor, fecha: data.venta?.fecha });
  } catch {
    return NextResponse.json({ error: 'Error al consultar tipo de cambio' }, { status: 502 });
  }
}
