// Punto único de lectura de BACKEND_URL. Nunca importar process.env.BACKEND_URL
// directamente desde un Server Component/Action/Route Handler — pasar siempre
// por aquí, para que un cambio futuro (ej. agregar timeout por defecto,
// cabeceras comunes) se haga en un solo lugar.
//
// Ver docs/frontend-arquitectura.md, sección 5.4: siempre el nombre de
// servicio interno de Docker (http://app:8080), nunca la URL pública,
// incluso durante el periodo en que el backend sigue siendo públicamente
// alcanzable para pruebas.

export function obtenerBackendUrl(): string {
  const url = process.env.BACKEND_URL;
  if (!url) {
    throw new Error(
      'BACKEND_URL no está definida. Revisar .env / variables de entorno del contenedor.'
    );
  }
  return url;
}
