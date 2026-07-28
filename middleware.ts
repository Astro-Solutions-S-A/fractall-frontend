import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Verifica la PRESENCIA de cookies de sesión — nunca su validez.
// La validez real (firma, expiración, tenant activo) la valida el backend
// en cada request; duplicar esa lógica aquí sería una fuente de desincronización.
// Ver docs/frontend-paginas.md, sección 1.
//
// Condición de redirección: faltan AMBAS cookies.
// Si solo falta fractall_session (access token expirado) pero existe fractall_refresh,
// se deja pasar — fetchAutenticado intentará refrescar el token antes de hacer cualquier
// llamada al backend. Redirigir aquí cuando hay refresh token válido descargaría al usuario
// al login sin razón.
const NOMBRE_COOKIE_SESION = 'fractall_session';
const NOMBRE_COOKIE_REFRESH = 'fractall_refresh';

export function middleware(request: NextRequest) {
  const tieneSesion = request.cookies.has(NOMBRE_COOKIE_SESION);
  const tieneRefresh = request.cookies.has(NOMBRE_COOKIE_REFRESH);

  if (!tieneSesion && !tieneRefresh) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Protege únicamente el grupo (app) — las rutas (auth) y api/health quedan
  // fuera de este matcher deliberadamente.
  matcher: [
    '/dashboard/:path*',
    '/empresa/:path*',
    '/productos/:path*',
    '/clientes/:path*',
    '/facturas/:path*',
    '/perfil/:path*',
  ],
};
