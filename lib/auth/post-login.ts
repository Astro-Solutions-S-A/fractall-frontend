import { redirect } from 'next/navigation';

// A dónde ir realmente (dashboard vs. wizard de onboarding de empresa)
// lo resuelve el layout protegido (app)/layout.tsx vía GET /empresa
// (ver frontend-paginas.md, Fase 4 de onboarding) — este helper solo
// entra al perímetro protegido, nunca decide el estado de negocio del
// lado del cliente.
export function redirectPostLogin(): never {
  redirect('/dashboard');
}
