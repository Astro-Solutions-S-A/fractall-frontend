# FRACTALL — Frontend

Frontend Next.js (App Router) para la plataforma de facturación electrónica FRACTALL. Consume el API Spring Boot como Backend-for-Frontend (BFF) — el navegador nunca habla directamente con el backend.

## Documentación de referencia

Antes de escribir código, revisar en `docs/`:

- **`frontend-arquitectura.md`** — patrón BFF, estrategia de datos (Server Components / Server Actions / Route Handlers), manejo de sesión, despliegue.
- **`frontend-disenno.md`** — tokens de color/tipografía, elemento de firma, voz y tono del copy.
- **`frontend-paginas.md`** — inventario completo de rutas y pantallas.

`openapi.json` en la raíz es el snapshot del contrato del backend usado para generar tipos (`npm run generate:types`) — no editar a mano; regenerar contra `$BACKEND_URL/v3/api-docs` cuando el backend cambie.

## Arranque local

```bash
npm install
cp .env.example .env   # completar BACKEND_URL y COOKIE_SECRET
npm run dev
```

## Estructura

```
app/
├── (auth)/     ← rutas públicas: login, registro, MFA, recuperación
├── (app)/      ← rutas protegidas: facturas, clientes, productos, empresa, perfil
└── api/        ← Route Handlers (BFF) — único punto de contacto con el backend
                   desde Client Components
```

## Despliegue

El frontend se despliega con el `docker-compose.yml` de este repo, separado del compose del backend. Ambos comparten la red Docker externa `fractall_borde` (ADR-069), que debe crearse una vez en el host antes de levantar cualquiera de los dos:

```bash
docker network create fractall_borde
docker compose up -d --build
```

Variables requeridas (entorno de Dokploy, o `.env` junto al `docker-compose.yml`):

- `BACKEND_URL=http://fractall-backend:8080` — URL interna del backend; nunca una URL pública.
- `COOKIE_SECRET` — generar con `openssl rand -base64 32`.

El puerto se publica solo en `127.0.0.1` (`3355` por defecto); el único ingreso es Cloudflare Tunnel. `infra/Caddyfile.snippet` es histórico: Caddy no se usa.

## Nota de seguridad — `npm audit`

`npm install` reporta 7 vulnerabilidades altas al día de este scaffold. Verificadas antes de ignorarlas:
- `@redocly/openapi-core` (dependencia de `openapi-typescript`, solo usada en `npm run generate:types`) arrastra `js-yaml`/`minimatch`/`brace-expansion` vulnerables — herramienta de build, nunca corre en producción.
- `postcss`/`sharp` vienen empaquetados **dentro de** `next@15.5.22` — no son dependencias directas de este proyecto; requieren que Next.js publique un patch. No ejecutar `npm audit fix --force`: sugiere bajar a `next@9.3.3`, una regresión, no una corrección.

Revisar de nuevo antes de cada despliegue a producción, no asumir que sigue siendo el mismo diagnóstico.

## Estado del proyecto

Base inicial — estructura de carpetas, configuración de Tailwind con los tokens de diseño ya definidos, placeholders de layout/página, Dockerfile y snippets de despliegue. Sin lógica de negocio implementada todavía (formularios, Server Actions, integración real con el backend, cliente shadcn/ui).
