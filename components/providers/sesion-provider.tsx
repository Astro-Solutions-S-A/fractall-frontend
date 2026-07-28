'use client';
import { createContext, useContext } from 'react';
import type { PerfilUsuario, EmpresaResumen } from '@/lib/api/perfil';

interface SesionContextValue {
  perfil: PerfilUsuario;
  empresas: EmpresaResumen[];
}

const SesionContext = createContext<SesionContextValue | null>(null);

export function SesionProvider({
  perfil,
  empresas,
  children,
}: {
  perfil: PerfilUsuario;
  empresas: EmpresaResumen[];
  children: React.ReactNode;
}) {
  return (
    <SesionContext.Provider value={{ perfil, empresas }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion(): SesionContextValue {
  const ctx = useContext(SesionContext);
  if (!ctx) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return ctx;
}
