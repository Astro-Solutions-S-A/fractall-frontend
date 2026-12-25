/** @type {import('next').NextConfig} */
const nextConfig = {
  // Requerido por el Dockerfile de runtime (frontend-arquitectura.md, sección 5.3):
  // genera .next/standalone con server.js y node_modules reducido.
  output: 'standalone',

  // Habilita forbidden() de next/navigation y app/(app)/forbidden.tsx: estado
  // "sin permiso" cuando el backend responde 403 (ADR-067).
  experimental: { authInterrupts: true },

  // El navegador nunca debe conocer BACKEND_URL — solo se lee en Server
  // Components, Server Actions y Route Handlers (todos server-side).
  // No se expone vía NEXT_PUBLIC_*.
};

module.exports = nextConfig;
