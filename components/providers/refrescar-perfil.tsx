'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const INTERVALO_MIN_MS = 60_000;

// El layout (app) lee /auth/perfil en cada render, pero en navegación cliente
// (soft navigation) los layouts compartidos no se vuelven a renderizar. Para que un
// cambio de rol/permisos se refleje sin cerrar sesión, se pide un router.refresh()
// cuando la pestaña vuelve a estar visible (máximo una vez por minuto).
export function RefrescarPerfil() {
  const router = useRouter();

  useEffect(() => {
    let ultimo = Date.now();
    function alVolver() {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - ultimo < INTERVALO_MIN_MS) return;
      ultimo = Date.now();
      router.refresh();
    }
    document.addEventListener('visibilitychange', alVolver);
    window.addEventListener('focus', alVolver);
    return () => {
      document.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('focus', alVolver);
    };
  }, [router]);

  return null;
}
