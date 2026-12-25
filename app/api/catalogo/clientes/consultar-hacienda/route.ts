import { type NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchAutenticado } from '@/lib/api/fetch';
import { respuestaErrorBff } from '@/lib/api/permiso';

const TIMEOUT_HACIENDA_MS = 15_000;

export async function GET(req: NextRequest) {
  // Verify session cookie exists before proxying (BFF guard)
  const store = await cookies();
  const tieneSesion = store.has('fractall_session') || store.has('fractall_refresh');

  if (!tieneSesion) {
    return new NextResponse(null, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const identificacion = searchParams.get('identificacion');

  if (!identificacion) {
    return NextResponse.json(
      { exitosa: false, mensajeError: 'El parámetro identificacion es requerido.' },
      { status: 400 }
    );
  }

  const backendParams = new URLSearchParams({ identificacion });

  let res: Response;
  try {
    res = await fetchAutenticado(`/catalogo/clientes/consultar-hacienda?${backendParams.toString()}`, {
      signal: AbortSignal.timeout(TIMEOUT_HACIENDA_MS),
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      return NextResponse.json(
        { exitosa: false, mensajeError: 'Hacienda no respondió a tiempo. Intentá de nuevo.' },
        { status: 504 }
      );
    }
    throw err;
  }

  if (!res.ok) {
    return respuestaErrorBff(res);
  }

  const body: unknown = await res.json();

  return NextResponse.json(body);
}
