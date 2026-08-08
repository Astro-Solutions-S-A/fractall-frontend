// Layout público — sin sidebar ni topbar de tenant.
// Cubre: login, registro, verificación de correo, recuperación de
// contraseña, selección de tenant y enrolamiento/verificación MFA.
// Ver docs/frontend-paginas.md, sección 2.1.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-papel px-lateral">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
