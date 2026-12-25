# ── Etapa 1: dependencias ──────────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ── Etapa 2: build ──────────────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# ── Etapa 3: runtime — imagen mínima vía output standalone de Next.js ──
FROM node:22-alpine AS runtime
WORKDIR /app

RUN addgroup -S nextjs && adduser -S nextjs -G nextjs

COPY --from=build --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nextjs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nextjs /app/public ./public

USER nextjs

# Default de build — el contenedor en ejecución puede sobrescribirlo (ver
# PORT en .env / docker-compose.yml). El server.js standalone de Next.js lee
# process.env.PORT automáticamente, así que un valor distinto en runtime ya
# alcanza para levantar en otro puerto sin tocar código.
ENV PORT=3355
# Docker sets HOSTNAME to the container id and server.js binds to it;
# without this the healthcheck cannot reach the server on loopback.
ENV HOSTNAME=0.0.0.0
# 127.0.0.1, not localhost: on Alpine localhost resolves to ::1 and server.js listens on IPv4 only.
EXPOSE 3355

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
    CMD wget -qO- http://127.0.0.1:${PORT}/api/health || exit 1

CMD ["node", "server.js"]
