import { fetchAutenticado } from '@/lib/api/fetch';
import { forbiddenSiSinPermiso, mensajeDeError } from '@/lib/api/permiso';

export interface EstadoPorAmbiente {
  sandbox: boolean;
  produccion: boolean;
}

export interface EmpresaResponse {
  id: string;
  razonSocial?: string;
  nombreComercial?: string;
  numeroIdentificacion?: string;
  tipoIdentificacion?: string;
  codigoActividad?: string;
  codigoProvincia?: string;
  canton?: string;
  distrito?: string;
  barrio?: string;
  otrasSenas?: string;
  telefono?: string;
  email?: string;
  ambienteHacienda?: string;
  status: string;
  certificadoPorAmbiente: EstadoPorAmbiente;
  credencialesPorAmbiente: EstadoPorAmbiente;
}

export interface ActualizarDatosFiscalesInput {
  razonSocial?: string;
  nombreComercial?: string;
  numeroIdentificacion?: string;
  tipoIdentificacion?: string;
  codigoActividad?: string;
  codigoProvincia?: string;
  canton?: string;
  distrito?: string;
  barrio?: string;
  otrasSenas?: string;
  telefono?: string;
  email?: string;
}

export type AmbienteHacienda = 'SANDBOX' | 'PRODUCCION';

export interface ConfigurarCredencialesInput {
  usuarioHacienda: string;
  password: string;
  ambiente: AmbienteHacienda;
}

export interface EmpresaError {
  campo?: string;
  mensaje: string;
}

export type ResultadoEmpresa<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: EmpresaError };

export type TipoComprobante = '01' | '02' | '03' | '04';

export interface ConsecutivosAmbienteResponse {
  facturaElectronica: number;
  notaDebito: number;
  notaCredito: number;
  tiquete: number;
}

export interface ConsecutivosResponse {
  sandbox: ConsecutivosAmbienteResponse;
  produccion: ConsecutivosAmbienteResponse;
}

export interface FijarConsecutivoInput {
  ambiente: AmbienteHacienda;
  tipoComprobante: TipoComprobante;
  nuevoValor: number;
}

export async function obtenerEmpresa(): Promise<EmpresaResponse | null> {
  const res = await fetchAutenticado('/empresa');
  forbiddenSiSinPermiso(res);
  if (!res.ok) return null;
  return res.json();
}

export async function actualizarDatosFiscales(
  input: ActualizarDatosFiscalesInput
): Promise<ResultadoEmpresa<EmpresaResponse>> {
  const res = await fetchAutenticado('/empresa', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (res.ok) {
    const data = (await res.json()) as EmpresaResponse;
    return { ok: true, data };
  }

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}

export async function cargarCertificado(
  formData: FormData
): Promise<ResultadoEmpresa> {
  // No Content-Type header — Node.js fetch sets multipart/form-data; boundary=... automatically
  const res = await fetchAutenticado('/empresa/certificado', {
    method: 'POST',
    body: formData,
  });

  if (res.ok) return { ok: true, data: undefined };

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}

export async function configurarCredenciales(
  input: ConfigurarCredencialesInput
): Promise<ResultadoEmpresa> {
  const res = await fetchAutenticado('/empresa/credenciales-hacienda', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (res.ok) return { ok: true, data: undefined };

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}

export async function cambiarAmbiente(
  ambiente: AmbienteHacienda
): Promise<ResultadoEmpresa> {
  const res = await fetchAutenticado('/empresa/ambiente', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ambiente }),
  });

  if (res.ok) return { ok: true, data: undefined };

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}

export async function obtenerConsecutivos(): Promise<ConsecutivosResponse | null> {
  const res = await fetchAutenticado('/empresa/consecutivos');
  forbiddenSiSinPermiso(res);
  if (!res.ok) return null;
  return res.json();
}

export async function fijarConsecutivo(
  input: FijarConsecutivoInput
): Promise<ResultadoEmpresa<ConsecutivosResponse>> {
  const res = await fetchAutenticado('/empresa/consecutivos', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (res.ok) {
    const data = (await res.json()) as ConsecutivosResponse;
    return { ok: true, data };
  }

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: { campo: body.campo, mensaje: mensajeDeError(res.status, body.mensaje) },
  };
}
