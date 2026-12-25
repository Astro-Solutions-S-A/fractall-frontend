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
  const q = searchParams.get('q');
  const top = searchParams.get('top');

  if (!q) {
    return NextResponse.json(
      { exitosa: false, mensajeError: 'El parámetro q es requerido.', cabys: [], total: 0, cantidad: 0 },
      { status: 400 }
    );
  }

  // Build backend query — encode q safely via URLSearchParams
  const backendParams = new URLSearchParams();
  backendParams.set('q', q);
  if (top) {
    const topInt = parseInt(top, 10);
    if (!isNaN(topInt)) backendParams.set('top', String(topInt));
  }

  let res: Response;
  try {
    res = await fetchAutenticado(`/catalogo/cabys?${backendParams.toString()}`, {
      signal: AbortSignal.timeout(TIMEOUT_HACIENDA_MS),
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      return NextResponse.json(
        {
          exitosa: false,
          mensajeError: 'Hacienda no respondió a tiempo. Intentá de nuevo.',
          cabys: [],
          total: 0,
          cantidad: 0,
        },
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
