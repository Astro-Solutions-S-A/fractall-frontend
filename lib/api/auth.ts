import { apiRequest, type ApiResult } from './client';
import type { AccessTokenResponse, LoginResponse, MfaPendienteResponse } from './types.manual';

export async function login(email: string, password: string): Promise<ApiResult<LoginResponse>> {
  const result = await apiRequest<Record<string, unknown>>({
    method: 'POST',
    path: '/auth/login',
    body: { email, password },
  });

  if (!result.ok) return result;

  const data = result.data;
  if ('accessToken' in data) {
    return { ok: true, data: { tipo: 'ACCESS_TOKEN', data: data as unknown as AccessTokenResponse } };
  }
  if ('tokenMfaPendiente' in data) {
    return { ok: true, data: { tipo: 'MFA_PENDIENTE', data: data as unknown as MfaPendienteResponse } };
  }
  // Asumido por eliminación — válido únicamente porque no hay una cuarta
  // forma documentada. Si el backend agrega un discriminador explícito
  // en el JSON (ej. "tipo": "ACCESS_TOKEN"), reemplazar este if/else por
  // un switch sobre ese campo — más robusto que inferir por forma.
  return { ok: true, data: { tipo: 'SELECCION_TENANT_REQUERIDA', data } };
}
