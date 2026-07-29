// Contrato manual para endpoints cuyo shape fue confirmado por el equipo de
// backend pero aún no se verificó de forma independiente contra
// /v3/api-docs (ver sección 3 de andamiaje-frontend-sesion-mfa.md). Reemplazar
// por el tipo autogenerado en cuanto se pueda confirmar contra el spec público
// — no debe vivir aquí de forma permanente.

export interface AccessTokenResponse {
  accessToken: string;         // JWT de vida corta (15 min)
  refreshToken: string | null; // Token opaco de 7 días. null en cambiar-tenant/refrescar.
  empresaId: string;           // UUID de la empresa activa en esta sesión
}

export interface MfaPendienteResponse {
  tokenMfaPendiente: string;     // JWT de alcance mínimo (10 min)
  requiereEnrolamiento: boolean; // true = debe llamar /mfa/enrolar; false = /mfa/verificar
}

// TODO: confirmar shape exacto con backend — pendiente desde la revisión de contrato.
export type SeleccionTenantRequeridaResponse = unknown;

export type LoginResponse =
  | { tipo: 'ACCESS_TOKEN'; data: AccessTokenResponse }
  | { tipo: 'MFA_PENDIENTE'; data: MfaPendienteResponse }
  | { tipo: 'SELECCION_TENANT_REQUERIDA'; data: SeleccionTenantRequeridaResponse };

// Shape de /auth/mfa/enrolar NO confirmado por backend — se necesita al
// menos el secreto TOTP y/o la imagen QR (base64 o URI otpauth://) para
// renderizar la pantalla de enrolamiento.
// TODO: reemplazar por el tipo real en cuanto se confirme.
export interface MfaEnrolamientoResponse {
  qrCodeBase64?: string;
  secretoManual?: string;
  otpauthUri?: string;
  [key: string]: unknown;
}
