import { apiRequest, type ApiResult } from './client';
import type { AccessTokenResponse, MfaEnrolamientoResponse } from './types.manual';

export async function iniciarEnrolamiento(
  tokenMfaPendiente: string
): Promise<ApiResult<MfaEnrolamientoResponse>> {
  return apiRequest<MfaEnrolamientoResponse>({
    method: 'POST',
    path: '/auth/mfa/enrolar',
    token: tokenMfaPendiente,
  });
}

// Asunción declarada, no verificada de forma independiente: confirmar
// MFA completa el login, por lo que debería devolver AccessTokenResponse
// — es la única forma coherente con el resto del flujo, pero no viene
// confirmada explícitamente contra el spec público.
export async function confirmarEnrolamiento(
  tokenMfaPendiente: string,
  codigo: string
): Promise<ApiResult<AccessTokenResponse>> {
  return apiRequest<AccessTokenResponse>({
    method: 'POST',
    path: '/auth/mfa/confirmar',
    token: tokenMfaPendiente,
    body: { codigo },
  });
}

export async function verificarCodigo(
  tokenMfaPendiente: string,
  codigo: string
): Promise<ApiResult<AccessTokenResponse>> {
  return apiRequest<AccessTokenResponse>({
    method: 'POST',
    path: '/auth/mfa/verificar',
    token: tokenMfaPendiente,
    body: { codigo },
  });
}
