// Requerido por el HEALTHCHECK del Dockerfile (frontend-arquitectura.md,
// sección 5.3) y por depends_on: condition: service_healthy en docker-compose.yml.
export async function GET() {
  return Response.json({ status: 'ok' });
}
