# Arquitectura del Frontend — FRACTALL

> Documento complementario a `arquitectura-facturacion-electronica-cr.md`, `plan-fases-release-1.md` y `endpoints-faltantes-frontend.md`. Registra las decisiones de arquitectura del frontend Next.js — no de diseño visual (ver `frontend-disenno.md`) ni de inventario de pantallas (ver `frontend-paginas.md`).

**Stack confirmado:** Next.js (App Router), desplegado con Dokploy con su propio Docker Compose, separado del backend, en subdominio propio: `https://fractall.app/`.

---

## 1. Next.js como Backend-for-Frontend (BFF), no como simple cliente del API

**Decisión central:** el navegador nunca habla directamente con el backend Spring. Next.js actúa como intermediario autenticado entre el navegador y el API.

Justificación: consistente con el principio de aislamiento de la arquitectura de backend, según el cual PostgreSQL/Vault deben ser "inalcanzables desde internet incluso ante un error de configuración de firewall" (sección 9.2 del documento de arquitectura). El backend no tiene ruta pública (ADR-060) — con el frontend en producción, se extiende el mismo principio de aislamiento:

- El backend no tiene exposición pública; PostgreSQL y Vault quedan fuera del alcance del frontend.
- Next.js y el `app` del backend comparten la red dedicada `fractall_borde` (ADR-069); el frontend conserva además su red `default`.
- Los Route Handlers de Next.js son los únicos que llaman al backend, usando la URL interna de Docker (`http://fractall-backend:8080` en despliegue), **nunca** una URL pública.

### Manejo de sesión

- Access token y refresh token se guardan como **cookies `httpOnly` + `Secure`**, seteadas por Server Actions/Route Handlers — **nunca en `localStorage`**. Esto cierra el vector de robo de token vía XSS.
- El JWT **nunca llega al JavaScript del cliente**. La UI condicionada a permisos se resuelve leyendo `GET /auth/perfil` desde un Server Component, no decodificando el token en el navegador.
- Si el backend responde `401`, el Route Handler/Server Action llama a `/auth/refrescar` con el refresh token de la cookie, reintenta la llamada original, y si el refresh también falla, limpia las cookies y fuerza redirect a `/login`.
- **Cambio de tenant en caliente:** el JWT nuevo que devuelve `/auth/cambiar-tenant` **reescribe** la cookie existente — nunca se acumula una segunda cookie de sesión.

---

## 2. Estrategia de datos — tres mecanismos, reparto estricto por tipo de operación

| Operación | Mecanismo | Por qué |
|---|---|---|
| **Lectura inicial de página** (listados, detalle de factura, perfil) | **Server Component**, llamando al backend directo (`http://fractall-backend:8080`) | Ya corre en el servidor de Next.js — no hay razón para saltar a un Route Handler propio solo para volver a saltar al backend. Es una llamada servidor-a-servidor dentro de `fractall_borde`. El HTML llega ya poblado con datos, sin parpadeo de carga inicial. |
| **Mutaciones** (crear factura, crear producto, login, reenviar) | **Server Actions** (`"use server"`) colocadas junto al formulario | Manejan el `set-cookie` de sesión de forma nativa en el flujo de respuesta HTTP — evita sincronizar cookies `httpOnly` manualmente desde JavaScript de cliente. |
| **Interactividad de cliente** (buscador CABYS mientras se escribe, autocompletar cliente, polling de estado de factura recién enviada) | **Route Handlers** (`app/api/**`) + **TanStack Query** desde un Client Component | El Client Component no puede leer cookies `httpOnly` ni llamar al backend directamente sin exponer la URL interna. |

**Consecuencia aceptada:** tres patrones de código distintos para tres necesidades distintas, no un único "hook de fetch" genérico para todo el proyecto. Evita el antipatrón común de convertir cada página en un Client Component con `useEffect` + `fetch`, que renuncia a las ventajas de Server Components.

### Generación de tipos desde OpenAPI

Los tipos TypeScript se generan automáticamente desde `/v3/api-docs` (`openapi-typescript`), no se mantienen a mano — evita que el contrato Java y el contrato TypeScript se desincronicen con el tiempo.

**El endpoint `GET /facturas/diagnostico/{comprobanteId}/xml-respuesta` se excluye explícitamente de la generación** — es una herramienta de soporte interno, no parte del contrato consumido por el frontend (ver `endpoints-faltantes-frontend.md`, sección 9).

---

## 3. Sistema de componentes

- **shadcn/ui + Tailwind** — primitivas accesibles (Radix UI por debajo: combobox, diálogo, dropdown) sin identidad visual preimpuesta. El estilo se define vía tokens propios (ver `frontend-disenno.md`), no vía el aspecto por defecto de una librería tipo Material UI/Ant Design.
- **Iconografía:** Phosphor Icons.
- **Notificaciones:** `sonner` para toasts.
- **Formularios:** `react-hook-form` + `zod`, con schemas idealmente derivados/alineados a los tipos generados desde OpenAPI para evitar doble mantenimiento de reglas de validación.

---

## 4. Patrones transversales

### 4.1 Paginación de listados

**Controles explícitos "Anterior / Siguiente", no scroll infinito.** Decisión basada en el perfil de usuario real: un contador o dueño de negocio auditando facturas fiscales necesita comparar montos entre filas y usar `Ctrl+F` del navegador para ubicar un consecutivo específico — ambos hábitos se rompen con scroll infinito. El backend ya implementa keyset pagination (cursor sobre UUID v7); el frontend solo necesita exponer ese cursor como "página siguiente", no reinterpretarlo como scroll.

Componente reutilizable único para los tres listados (productos, clientes, facturas) que comparten el mismo envelope `{ items, nextCursor }`.

### 4.2 Permisos en la interfaz

Componente wrapper único:
```tsx
<ConPermiso codigo="factura.reenviar">
  <BotonReenviar />
</ConPermiso>
```
Resuelto desde el layout raíz protegido (`(app)/layout.tsx`, Server Component que llama `GET /auth/perfil` una sola vez y lo distribuye vía Context) — nunca recalculado por pantalla, nunca decodificando el JWT en cliente.

**Advertencia explícita:** esto controla solo visibilidad de UI. La autorización real la sigue validando el backend en cada request, con o sin este componente — nunca asumir que ocultar un botón en el frontend sustituye la validación de permiso en el servidor.

### 4.3 Manejo de errores

Interceptor único en la capa de Route Handlers/Server Actions que traduce la respuesta de error del backend a un formato uniforme `{ campo?: string, mensaje: string }`, consumido por un único componente de error en formularios y un único patrón de toast para errores de acción — evita manejo de `catch` improvisado y disperso por formulario.

### 4.4 Estados de carga y vacío

Skeletons mientras el Server Component resuelve datos; estados vacíos tratados como invitación a actuar ("Aún no tiene productos registrados — Agregar el primero"), no como mensaje neutro de "no hay datos".

---

## 5. Despliegue — Docker Compose / Cloudflare Tunnel

### 5.1 Ingreso

El único ingreso es Cloudflare Tunnel: `cloudflared` en el host envía `fractall.app` a `http://127.0.0.1:3355`. No se usa Caddy y el backend no tiene ruta pública.

### 5.2 Servicio `frontend` en `docker-compose.yml`

El frontend tiene su propio `docker-compose.yml`. La red `fractall_borde` es externa y se crea antes, una vez por host: `docker network create fractall_borde` (ADR-069).

```yaml
services:
  frontend:
    build: .
    restart: unless-stopped
    ports:
      - "127.0.0.1:${PORT:-3355}:${PORT:-3355}"
    networks:
      - default
      - fractall_borde
    environment:
      - NODE_ENV=production
      - PORT=${PORT:-3355}
      - HOSTNAME=0.0.0.0                    # escucha en el contenedor; el host solo publica 127.0.0.1
      - BACKEND_URL=${BACKEND_URL}          # en despliegue: http://fractall-backend:8080
      - COOKIE_SECRET=${COOKIE_SECRET}      # para firmar/cifrar las cookies httpOnly de sesión
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:${PORT:-3355}/api/health"]
      interval: 15s
      timeout: 5s
      start_period: 20s
      retries: 3

networks:
  fractall_borde:
    name: fractall_borde
    external: true
```

### 5.3 `frontend/Dockerfile`

```dockerfile
# ── Etapa 1: dependencias ──────────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ── Etapa 2: build ──────────────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ── Etapa 3: runtime — imagen mínima vía output standalone de Next.js ──
FROM node:22-alpine AS runtime
WORKDIR /app

RUN addgroup -S nextjs && adduser -S nextjs -G nextjs

COPY --from=build --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nextjs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nextjs /app/public ./public

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
    CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]
```

Requiere `output: 'standalone'` en `next.config.js` y una ruta `app/api/health/route.ts` trivial (`return Response.json({ status: 'ok' })`), mismo patrón que `/actuator/health` del backend.

**Construcción en arquitectura ARM:** la VM Ampere A1 es `arm64` nativo. Construir desde una máquina `amd64` sin `docker buildx --platform linux/arm64` produce una imagen incompatible que falla al arrancar — mismo riesgo ya identificado para el backend.

### 5.4 Variable de entorno del backend

```
BACKEND_URL=http://fractall-backend:8080
```
Nunca la URL pública del backend. `fractall-backend` es el alias del servicio `app` en la red `fractall_borde`, a la que PostgreSQL y Vault no se unen.

---

## 6. Pendiente de decidir

- [ ] Confirmar si existe necesidad de integraciones externas contra el API (no solo el propio frontend) antes de cerrar el backend a `red_interna` exclusivamente — cambia la topología de red si la respuesta es sí.
- [ ] Definir fecha/criterio de cierre de la transición (cuándo se considera "terminada la v1 del frontend" para mover el backend a red interna).
