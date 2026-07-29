'use server';
import { cookies } from 'next/headers';

const COOKIE_SESSION = 'fractall_session';
const COOKIE_REFRESH = 'fractall_refresh';
const COOKIE_EMPRESA = 'fractall_empresa';
const COOKIE_SELECT_TENANT = 'fractall_select_tenant';
const COOKIE_MFA_PENDING = 'fractall_mfa_pending';

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function obtenerTokenSesion(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(COOKIE_SESSION)?.value;
}

export async function obtenerTokenRefresh(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(COOKIE_REFRESH)?.value;
}

export async function obtenerEmpresaId(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(COOKIE_EMPRESA)?.value;
}

export async function obtenerTokenSeleccionTenant(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(COOKIE_SELECT_TENANT)?.value;
}

export async function obtenerTokenMfaPendiente(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(COOKIE_MFA_PENDING)?.value;
}

export async function establecerSesionCompleta(accessToken: string, refreshToken: string | null, empresaId: string) {
  const store = await cookies();
  store.set(COOKIE_SESSION, accessToken, { ...BASE_COOKIE_OPTIONS, maxAge: 60 * 15 });
  if (refreshToken) {
    store.set(COOKIE_REFRESH, refreshToken, { ...BASE_COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 7 }); // 604800s — confirmado: RefreshTokenService.java:39
  }
  store.set(COOKIE_EMPRESA, empresaId, { ...BASE_COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 7 });
}

export async function establecerTokenSeleccionTenant(token: string) {
  const store = await cookies();
  store.set(COOKIE_SELECT_TENANT, token, { ...BASE_COOKIE_OPTIONS, maxAge: 60 * 5 });
}

export async function establecerTokenMfaPendiente(token: string) {
  const store = await cookies();
  store.set(COOKIE_MFA_PENDING, token, { ...BASE_COOKIE_OPTIONS, maxAge: 60 * 10 });
}

export async function limpiarSesion() {
  const store = await cookies();
  store.delete(COOKIE_SESSION);
  store.delete(COOKIE_REFRESH);
  store.delete(COOKIE_EMPRESA);
}

export async function limpiarTokensTemporales() {
  const store = await cookies();
  store.delete(COOKIE_SELECT_TENANT);
  store.delete(COOKIE_MFA_PENDING);
}
