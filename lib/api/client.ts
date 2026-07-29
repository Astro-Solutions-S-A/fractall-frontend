import { obtenerBackendUrl } from '@/lib/env';
import { normalizarError, type ErrorNormalizado } from './errors';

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

  const res = await fetch(`${obtenerBackendUrl()}${path}`, {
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
