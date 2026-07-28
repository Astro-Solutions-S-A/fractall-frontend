import { obtenerBackendUrl } from '@/lib/env';

export interface EmpresaResumen {
  empresaId: string;
  razonSocial: string;
  nombreComercial: string | null;
  rolCodigo: string;
  estadoMembresia: string;
}

export interface PerfilUsuario {
  usuarioId: string;
  nombre: string;
  email: string;
  mfaHabilitado: boolean;
  empresaActiva: EmpresaResumen;
  permisos: string[];
}

export async function obtenerPerfil(accessToken: string): Promise<PerfilUsuario | null> {
  const res = await fetch(`${obtenerBackendUrl()}/auth/perfil`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return res.json();
}

export async function obtenerMisEmpresas(token: string): Promise<EmpresaResumen[]> {
  const res = await fetch(`${obtenerBackendUrl()}/auth/mis-empresas`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return [];
  return res.json();
}
