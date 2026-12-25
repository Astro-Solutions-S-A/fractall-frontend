// Punto único de lectura de BACKEND_URL. Nunca importar process.env.BACKEND_URL
// directamente desde un Server Component/Action/Route Handler — pasar siempre
// por aquí, para que un cambio futuro (ej. agregar timeout por defecto,
// cabeceras comunes) se haga en un solo lugar.
//
// Ver docs/frontend-arquitectura.md, sección 5.4: en despliegue siempre la
// URL interna http://fractall-backend:8080 (red Docker fractall_borde,
// ADR-069), nunca una URL pública.

export function obtenerBackendUrl(): string {
  const url = process.env.BACKEND_URL;
  if (!url) {
    throw new Error(
      'BACKEND_URL no está definida. Revisar .env / variables de entorno del contenedor.'
    );
  }
  return url;
}
