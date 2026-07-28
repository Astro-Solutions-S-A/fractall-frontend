import { redirect } from 'next/navigation';

// Redirección simple a /facturas en la v1 — sin resumen/analítica dedicado.
// Ver docs/frontend-paginas.md, sección 2.2.
export default function DashboardPage() {
  redirect('/facturas');
}
