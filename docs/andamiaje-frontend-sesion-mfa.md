# Andamiaje de Frontend — Sesión, API y MFA (FRACTALL)

> Documento complementario a `frontend-arquitectura.md`, `frontend-disenno.md` y `frontend-paginas.md`. Registra el andamiaje técnico compartido (capa de datos, validación, sesión y flujo de MFA) construido antes de las pantallas de registro/login. No sustituye a esos documentos — los operacionaliza.

---

## 1. Estructura de módulos

```
frontend/src/lib/
├── api/
│   ├── types.generated.ts   ← autogenerado por openapi-typescript, nunca editar a mano
│   ├── types.manual.ts      ← contratos provisionales (login, mfa, tenant) — deuda de Fase 0
│   ├── client.ts            ← wrapper fetch servidor-a-servidor
│   ├── auth.ts               ← capa específica de autenticación sobre client.ts
│   ├── mfa.ts                ← capa específica de MFA sobre client.ts
│   └── errors.ts             ← traducción uniforme de errores
├── session/
│   └── cookies.ts            ← set/get/clear cookies httpOnly (sesión + token MFA pendiente)
└── validation/
    ├── auth.schema.ts        ← zod: registro, login, mfa, recuperar/restablecer password
    └── empresa.schema.ts     ← zod: datos fiscales, certificado, credenciales Hacienda
```

---

## 2. Generación de tipos desde OpenAPI

```json
// package.json
"scripts": {
  "generate:types": "openapi-typescript https://frac-stag.astro-solutions.net/v3/api-docs -o src/lib/api/types.generated.ts"
}
```

**Matiz importante:** este script corre en tiempo de desarrollo/build en la máquina del desarrollador, no en runtime de la aplicación desplegada. Usar la URL pública de staging aquí **no** contradice la regla de que `BACKEND_URL` en runtime debe ser siempre el nombre de servicio interno (`http://<servicio-backend>:8080`) — son dos cosas distintas: un script de desarrollador leyendo un contrato una vez, versus tráfico de producción entre contenedores.

---

## 3. Estado del contrato de backend (a la fecha de este documento)

Se envió una revisión formal al backend con 4 puntos de brecha entre `/v3/api-docs` y lo que el frontend necesita. Resultado reportado por backend:

| # | Punto | Estado reportado |
|---|---|---|
| 1 | Respuestas sin tipar en `/auth/login`, `/auth/seleccionar-tenant`, `/auth/cambiar-tenant`, `/auth/mfa/*`, `/auth/mis-empresas`, `/auth/perfil`, `/auth/refrescar`, `/auth/logout` | Cerrado — `/auth/login` expone `oneOf(AccessTokenResponse, MfaPendienteResponse, SeleccionTenantRequeridaResponse)` con discriminador `requiereEnrolamiento: boolean` |
| 2 | Campos obligatorios no anotados (`RegistroRequest`, `ConfigurarCredencialHaciendaRequest`, `CargarCertificadoRequest.pin`) | No era gap de anotación — `@NotBlank` ya existía. El gap real era que `GlobalExceptionHandler` no manejaba `MethodArgumentNotValidException`, dejando `ProblemDetail` genérico en vez de `MensajeResponse`. Corregido. |
| 3 | Duración del refresh token (no documentada) | No requiere cambio de código. **Confirmado: 7 días (`EXPIRACION_DIAS = 7`, hardcodeado, no configurable por variable de entorno).** Frontend debe usar `maxAge = 604800`. |
| 4 | Estructura de errores 4xx en Autenticación/Empresa | Cerrado vía los `@ApiResponse` del punto 1 y el handler del punto 2. Shape confirmado: `MensajeResponse { mensaje: string }` uniforme en toda la app. El detalle de campo (si aplica) viene embebido en el string (`"campo: mensaje"`), no como propiedad separada. |

**Nota de verificación:** al recuperar `/v3/api-docs` directamente para confirmar los cambios del punto 1, el spec obtenido no reflejaba las modificaciones reportadas (sin `oneOf`, sin los schemas `AccessTokenResponse`/`MfaPendienteResponse`, sin los `required` de los puntos 2). El equipo del proyecto verificó manualmente por otra vía que el cambio sí está desplegado y se decidió avanzar sobre esa base. **Los tipos de las secciones 4, 5 y 11 de este documento no están confirmados de forma independiente contra el spec público — están tomados de la confirmación manual del equipo.** Si en algún momento se regenera `types.generated.ts` y no coincide con lo aquí documentado, este archivo (`types.manual.ts`) tiene prioridad para diagnóstico, no al revés.

### Pendiente abierto, no resuelto en la revisión anterior

No se encontró, en el contrato ni en la arquitectura, mención de *rate limiting* específico sobre el código TOTP de 6 dígitos en `/auth/mfa/verificar` (a diferencia del bloqueo por fuerza bruta ya documentado para contraseña, sección 3.4 de `arquitectura-facturacion-electronica-cr.md`). Un código de 6 dígitos son un millón de combinaciones — sin límite de intentos en el backend, es una superficie de fuerza bruta real contra la última barrera de `ADMIN_EMPRESA`. El frontend puede limitar reintentos en UI, pero eso no protege contra una llamada directa al endpoint. **Pendiente de confirmar con backend antes de cerrar la fase de MFA como terminada.**

### Pendiente abierto — shape de `SeleccionTenantRequeridaResponse`

Se confirmaron los campos de `AccessTokenResponse` y `MfaPendienteResponse`, pero no los de `SeleccionTenantRequeridaResponse`. Se modela como `unknown` explícito hasta confirmarlo — la pantalla de selección de tenant multiempresa queda fuera de alcance de este andamiaje hasta cerrar este punto.

---

## 4. `api/types.manual.ts`

```ts
// Contrato manual para endpoints cuyo shape fue confirmado por el equipo de
// backend pero aún no se verificó de forma independiente contra
// /v3/api-docs (ver sección 3 de este documento). Reemplazar por el tipo
// autogenerado en cuanto se pueda confirmar contra el spec público — no
// debe vivir aquí de forma permanente.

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
```

---

## 5. `session/cookies.ts`

```ts
import { cookies } from 'next/headers';
import { decodeJwt } from 'jose';
import type { AccessTokenResponse } from '../api/types.manual';

const ACCESS_TOKEN_COOKIE = 'fractall_access_token';
const REFRESH_TOKEN_COOKIE = 'fractall_refresh_token';
const MFA_PENDING_COOKIE = 'fractall_mfa_pending';

const ACCESS_TOKEN_MAX_AGE = 60 * 15;           // 15 min — AccessTokenResponse.accessToken
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 604800s — confirmado: RefreshTokenService.java:39
const MFA_PENDING_MAX_AGE = 60 * 10;            // 10 min — MfaPendienteResponse.tokenMfaPendiente

const baseCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

// ── Sesión (access + refresh) ────────────────────────────────────────

export async function setSessionCookies(tokens: AccessTokenResponse): Promise<void> {
  const store = await cookies();

  store.set(ACCESS_TOKEN_COOKIE, tokens.accessToken, {
    ...baseCookieOptions,
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });

  // tokens.refreshToken es null en cambiar-tenant/refrescar — el backend
  // no reemite uno nuevo ahí. No sobrescribir la cookie existente con
  // null: sería revocar la sesión por accidente en un flujo que no
  // debería tocarla.
  if (tokens.refreshToken) {
    store.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken, {
      ...baseCookieOptions,
      maxAge: REFRESH_TOKEN_MAX_AGE,
    });
  }
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

export async function getRefreshToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(REFRESH_TOKEN_COOKIE)?.value ?? null;
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_TOKEN_COOKIE);
  store.delete(REFRESH_TOKEN_COOKIE);
}

// ── Token MFA pendiente (vida corta, entre login y enrolar/verificar) ─

export async function setMfaPendingToken(token: string): Promise<void> {
  const store = await cookies();
  store.set(MFA_PENDING_COOKIE, token, {
    ...baseCookieOptions,
    maxAge: MFA_PENDING_MAX_AGE,
  });
}

export async function getMfaPendingToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(MFA_PENDING_COOKIE)?.value ?? null;
}

export async function clearMfaPendingToken(): Promise<void> {
  const store = await cookies();
  store.delete(MFA_PENDING_COOKIE);
}

// ── Lectura de claims — nunca verificación de firma ────────────────────

/**
 * Decodifica el access token para leer empresaId sin llamar al backend.
 * ADVERTENCIA DE DISEÑO: esto NO valida la firma del JWT — decodeJwt de
 * `jose` solo lee el payload. No es una frontera de seguridad; sirve
 * únicamente para hidratar UI (ej. mostrar la empresa activa en el
 * topbar sin una llamada de red extra). La autorización real de cada
 * request protegido la sigue validando el backend con la firma completa
 * (frontend-arquitectura.md, sección 4.2). Si esta función se usa alguna
 * vez para decidir algo con implicación de seguridad (mostrar/ocultar un
 * permiso crítico, por ejemplo), es un uso incorrecto — para eso existe
 * GET /auth/perfil.
 */
export async function getActiveEmpresaIdFromToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const payload = decodeJwt(token);
    return typeof payload.empresaId === 'string' ? payload.empresaId : null;
  } catch {
    // Token malformado o corrupto — tratar como sesión inválida, no lanzar.
    return null;
  }
}
```

**Nota de coherencia entre `AccessTokenResponse.empresaId` y `getActiveEmpresaIdFromToken()`:** no son redundantes. El primero se usa justo después de un login exitoso, cuando el `AccessTokenResponse` está a mano. El segundo cubre un Server Component que renderiza en una request posterior, donde ya no se tiene el response original — solo la cookie.

---

## 6. `api/client.ts`

```ts
const BACKEND_URL = process.env.BACKEND_URL; // http://<servicio-interno>:8080 — nunca la URL pública

interface ApiRequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  body?: unknown;
  multipart?: FormData;
  token?: string; // access token, o el token pendiente (mfa/selección) según el paso del flujo
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: ErrorNormalizado };

export async function apiRequest<T>(options: ApiRequestOptions): Promise<ApiResult<T>> {
  const { method, path, body, multipart, token } = options;

  const headers: HeadersInit = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!multipart) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BACKEND_URL}${path}`, {
    method,
    headers,
    body: multipart ?? (body ? JSON.stringify(body) : undefined),
    cache: 'no-store', // llamadas autenticadas/mutaciones nunca deben cachearse
  });

  if (res.ok) {
    const data = (await safeJson(res)) as T;
    return { ok: true, data };
  }

  const errorBody = await safeJson(res);
  return { ok: false, status: res.status, error: normalizarError(res.status, errorBody) };
}

async function safeJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return null; }
}
```

**Decisión de diseño:** `apiRequest` es agnóstico del dominio de autenticación — no discrimina internamente entre `AccessTokenResponse`/`MfaPendienteResponse`/`SeleccionTenantRequeridaResponse`. Esa responsabilidad vive en `api/auth.ts` (sección 10), específicamente en quien llama a `/auth/login`. Mezclar esa lógica en el cliente genérico lo volvería un cliente de un solo endpoint disfrazado de genérico.

---

## 7. `api/errors.ts`

```ts
interface ErrorNormalizado {
  campo?: string;
  mensaje: string;
}

export function normalizarError(status: number, body: unknown): ErrorNormalizado {
  // Confirmado por backend (sección 3, punto 4): MensajeResponse { mensaje: string }
  // es el shape uniforme de error en toda la app, incluyendo Autenticación y Empresa.
  if (isMensajeResponse(body)) {
    return { mensaje: body.mensaje };
  }

  // Fallback defensivo — no debería alcanzarse dado el shape confirmado,
  // pero se mantiene por si algún endpoint aún no migrado devuelve
  // ProblemDetail crudo u otra forma no anticipada.
  return { mensaje: mensajePorStatus(status) };
}

function mensajePorStatus(status: number): string {
  switch (status) {
    case 401: return 'Sesión inválida o expirada';
    case 403: return 'No tiene permiso para realizar esta acción';
    case 409: return 'La operación no es válida en el estado actual';
    case 429: return 'Demasiados intentos, intente de nuevo más tarde';
    default: return 'Ocurrió un error inesperado';
  }
}
```

**Limitación conocida, aceptada por ahora:** `MensajeResponse` no trae un campo `campo` separado — el detalle de validación va embebido en el string (`"campo: mensaje"`). Mientras eso no cambie, `react-hook-form` muestra el mensaje a nivel de formulario completo, no anclado a un input específico (ej. "el email ya está registrado" no resalta el campo `email`). Backend dejó anotado que agregar `errores: { campo, mensaje }[]` a `MensajeResponse` es una mejora futura posible, no un compromiso actual.

---

## 8. `validation/auth.schema.ts`

```ts
import { z } from 'zod';

export const registroSchema = z.object({
  nombre: z.string().min(1).max(255),
  email: z.string().email().max(255),
  password: z.string().min(8).max(72),
  razonSocial: z.string().min(1).max(255),
});

export const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

export const mfaCodigoSchema = z.object({
  codigo: z.string().regex(/^\d{6}$/),
});

export const restablecerPasswordSchema = z.object({
  token: z.string().min(1),
  nuevaPassword: z.string().min(8).max(72),
});

export const recuperarPasswordSchema = z.object({ email: z.string().min(1) });
export const reenviarVerificacionSchema = z.object({ email: z.string().min(1) });
```

---

## 9. `validation/empresa.schema.ts`

```ts
import { z } from 'zod';

export const datosFiscalesSchema = z.object({
  razonSocial: z.string().max(255),
  nombreComercial: z.string().max(255).optional(),
  numeroIdentificacion: z.string().max(20),
  tipoIdentificacion: z.enum(['01', '02', '03', '04']),
  codigoActividad: z.string().length(6),
  codigoProvincia: z.string().length(1),
  canton: z.string().max(2),
  distrito: z.string().max(2),
  barrio: z.string().max(100).optional(),
  otrasSenas: z.string().min(5).max(300),   // ← min 5, ver nota abajo
  telefono: z.string().max(20).optional(),
  email: z.string().email().max(255).optional(),
});

export const cargarCertificadoSchema = z.object({
  certificado: z.instanceof(File),
  pin: z.string().min(1, 'El PIN es obligatorio para poder firmar comprobantes con este certificado'),
});

export const credencialHaciendaSchema = z.object({
  usuarioHacienda: z.string().max(255).min(1),
  password: z.string().min(1),
});
```

**Nota sobre `otrasSenas.min(5)`:** este mínimo no sale del OpenAPI (ahí no tiene mínimo declarado) — sale de la función `fn_actualizar_status_empresa` de `arquitectura-facturacion-electronica-cr.md` (`length(trim(NEW.otras_senas)) < 5` bloquea el avance de estado de la empresa). Si el frontend no replica esta regla, el usuario completaría el paso de datos fiscales del wizard "con éxito" y quedaría atascado sin explicación en `DATOS_FISCALES_INCOMPLETOS` — la validación del cliente debe reflejar la regla real del trigger de base de datos, no solo los límites HTTP del schema.

**Nota sobre el PIN del certificado:** confirmado como obligatorio por definición de negocio — es la credencial que el backend necesita para extraer la llave privada del `.p12` al momento de firmar el XML-DSig (no para "cifrar" el archivo, que ya viene protegido desde su generación). El OpenAPI original no lo marcaba como `required`; quedó pendiente para backend anotar `@NotBlank` explícito en el DTO para que la obligatoriedad no dependa únicamente de la validación del frontend.

---

## 10. `api/auth.ts`

```ts
import { apiRequest, type ApiResult } from './client';
import type { AccessTokenResponse, LoginResponse } from './types.manual';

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
```

---

## 11. `api/mfa.ts`

```ts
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
// confirmada explícitamente contra el spec público (ver sección 3).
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
```

---

## 12. `lib/auth/post-login.ts`

Punto único de decisión post-autenticación, para no duplicar la lógica de "a dónde redirigir tras login exitoso" en cada Server Action que completa el flujo (login directo, confirmación de enrolamiento MFA, verificación de código MFA).

```ts
import { redirect } from 'next/navigation';

// A dónde ir realmente (dashboard vs. wizard de onboarding de empresa)
// lo resuelve el layout protegido (app)/layout.tsx vía GET /empresa
// (ver frontend-paginas.md, Fase 4 de onboarding) — este helper solo
// entra al perímetro protegido, nunca decide el estado de negocio del
// lado del cliente.
export function redirectPostLogin(): never {
  redirect('/dashboard');
}
```

---

## 13. Server Actions

### `app/(auth)/login/actions.ts`

```ts
'use server';

import { redirect } from 'next/navigation';
import { login } from '@/lib/api/auth';
import { loginSchema } from '@/lib/validation/auth.schema';
import { setSessionCookies, setMfaPendingToken } from '@/lib/session/cookies';
import { redirectPostLogin } from '@/lib/auth/post-login';

export async function loginAction(email: string, password: string) {
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) return { error: 'Correo o contraseña inválidos' };

  const result = await login(email, password);
  if (!result.ok) return { error: result.error.mensaje };

  const { tipo, data } = result.data;

  if (tipo === 'ACCESS_TOKEN') {
    await setSessionCookies(data);
    redirectPostLogin();
  }

  if (tipo === 'MFA_PENDIENTE') {
    await setMfaPendingToken(data.tokenMfaPendiente);
    redirect(data.requiereEnrolamiento ? '/mfa/enrolar' : '/mfa/verificar');
  }

  // SELECCION_TENANT_REQUERIDA: fuera de alcance hasta confirmar el shape
  // real de ese schema (types.manual.ts sigue con TODO ahí).
  return { error: 'Selección de empresa: pantalla pendiente de construir' };
}
```

### `app/(auth)/mfa/enrolar/actions.ts`

```ts
'use server';

import { redirect } from 'next/navigation';
import { iniciarEnrolamiento, confirmarEnrolamiento } from '@/lib/api/mfa';
import { mfaCodigoSchema } from '@/lib/validation/auth.schema';
import { getMfaPendingToken, clearMfaPendingToken, setSessionCookies } from '@/lib/session/cookies';
import { redirectPostLogin } from '@/lib/auth/post-login';

export async function iniciarEnrolamientoAction() {
  const token = await getMfaPendingToken();
  if (!token) redirect('/login'); // llegó sin pasar por login, no hay token que exhibir

  const result = await iniciarEnrolamiento(token);
  if (!result.ok) return { error: result.error.mensaje };
  return { data: result.data };
}

export async function confirmarEnrolamientoAction(codigo: string) {
  const token = await getMfaPendingToken();
  if (!token) redirect('/login');

  const parsed = mfaCodigoSchema.safeParse({ codigo });
  if (!parsed.success) return { error: 'El código debe tener exactamente 6 dígitos' };

  const result = await confirmarEnrolamiento(token, codigo);
  if (!result.ok) return { error: result.error.mensaje };

  await clearMfaPendingToken();
  await setSessionCookies(result.data);
  redirectPostLogin();
}
```

### `app/(auth)/mfa/verificar/actions.ts`

```ts
'use server';

import { redirect } from 'next/navigation';
import { verificarCodigo } from '@/lib/api/mfa';
import { mfaCodigoSchema } from '@/lib/validation/auth.schema';
import { getMfaPendingToken, clearMfaPendingToken, setSessionCookies } from '@/lib/session/cookies';
import { redirectPostLogin } from '@/lib/auth/post-login';

export async function verificarCodigoAction(codigo: string) {
  const token = await getMfaPendingToken();
  if (!token) redirect('/login');

  const parsed = mfaCodigoSchema.safeParse({ codigo });
  if (!parsed.success) return { error: 'El código debe tener exactamente 6 dígitos' };

  const result = await verificarCodigo(token, codigo);
  if (!result.ok) {
    // No se distingue "código incorrecto" de "token de 10 min ya vencido"
    // salvo que el mensaje del backend lo diga explícito — MensajeResponse
    // es el shape uniforme de error confirmado (sección 3, punto 4).
    return { error: result.error.mensaje };
  }

  await clearMfaPendingToken();
  await setSessionCookies(result.data);
  redirectPostLogin();
}

export async function cancelarMfaAction() {
  // Salida de emergencia: el usuario decide no continuar con MFA a medio
  // camino. Limpiar el token pendiente evita que quede una cookie de 10
  // minutos huérfana intentando reutilizarse contra un flujo abandonado.
  await clearMfaPendingToken();
  redirect('/login');
}
```

---

## 14. Pendientes consolidados

- [ ] Confirmar shape exacto de `SeleccionTenantRequeridaResponse` — bloquea la pantalla de selección de tenant multiempresa.
- [ ] Confirmar shape exacto de `MfaEnrolamientoResponse` (QR/secreto TOTP) — bloquea la pantalla `/mfa/enrolar`.
- [ ] Confirmar con backend si existe *rate limiting* sobre el código TOTP de 6 dígitos en `/auth/mfa/verificar` — no hay evidencia de esto en la arquitectura ni en el contrato, a diferencia del bloqueo por fuerza bruta ya implementado sobre contraseña.
- [ ] Confirmar de forma independiente (regenerando `types.generated.ts` contra `/v3/api-docs`) que los tipos de las secciones 4, 5, 10 y 11 coinciden con el spec público — a la fecha de este documento, la verificación automática no reflejó los cambios reportados por backend; se avanzó sobre confirmación manual del equipo.
- [ ] Evaluar con backend agregar `errores: { campo, mensaje }[]` a `MensajeResponse` para poder anclar errores de validación a inputs específicos en los formularios.
- [ ] Backend: anotar `CargarCertificadoRequest.pin` como `@NotBlank`/`requiredMode = REQUIRED` explícito (defensa en profundidad — hoy la obligatoriedad depende solo de la validación del frontend).
