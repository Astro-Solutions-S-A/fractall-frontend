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

## Despliegue — `infra/`

Este repo se despliega como subcarpeta `frontend/` dentro del `docker-compose.yml` que ya existe en el repositorio del backend — **no incluye su propio `docker-compose.yml`**. `infra/` contiene los snippets a fusionar a mano:

- `infra/docker-compose.frontend.snippet.yml` — bloque del servicio `frontend` para pegar en el `docker-compose.yml` del backend.
- `infra/Caddyfile.snippet` — los dos bloques de dominio para pegar en el `Caddyfile` existente.

`COOKIE_SECRET` se define en el `.env` que ya vive junto a **ese** `docker-compose.yml` (el del backend) — no en el `.env` de este repo, que es solo para `npm run dev` local. Generar con `openssl rand -base64 32`.

## Nota de seguridad — `npm audit`

`npm install` reporta 7 vulnerabilidades altas al día de este scaffold. Verificadas antes de ignorarlas:
- `@redocly/openapi-core` (dependencia de `openapi-typescript`, solo usada en `npm run generate:types`) arrastra `js-yaml`/`minimatch`/`brace-expansion` vulnerables — herramienta de build, nunca corre en producción.
- `postcss`/`sharp` vienen empaquetados **dentro de** `next@15.5.22` — no son dependencias directas de este proyecto; requieren que Next.js publique un patch. No ejecutar `npm audit fix --force`: sugiere bajar a `next@9.3.3`, una regresión, no una corrección.

Revisar de nuevo antes de cada despliegue a producción, no asumir que sigue siendo el mismo diagnóstico.

## Estado del proyecto

Base inicial — estructura de carpetas, configuración de Tailwind con los tokens de diseño ya definidos, placeholders de layout/página, Dockerfile y snippets de despliegue. Sin lógica de negocio implementada todavía (formularios, Server Actions, integración real con el backend, cliente shadcn/ui).
