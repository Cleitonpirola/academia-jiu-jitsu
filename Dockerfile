# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
RUN npm ci

FROM dependencies AS build
COPY apps ./apps
COPY packages ./packages
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npm run db:generate && npm run build

# Executado somente pelo Compose separado de manutenção; não migra ao iniciar a API.
FROM build AS migration
CMD ["node", "node_modules/prisma/build/index.js", "migrate", "deploy"]

FROM base AS production-dependencies
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
RUN npm ci --omit=dev --ignore-scripts

FROM base AS runtime
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3333 SEED_LOCAL=false TATAME_ADMIN_LOCAL=false
COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build --chown=node:node /app/apps/api ./apps/api
COPY --from=build --chown=node:node /app/apps/web/dist ./apps/web/dist
COPY --from=build --chown=node:node /app/packages/shared ./packages/shared
COPY --chown=node:node package.json ./
COPY --chown=node:node scripts/start-vps.mjs ./scripts/start-vps.mjs
USER node
EXPOSE 3333
# Liveness: confirma API + frontend; banco e análises são conferidos após login em /api/health.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3333/',{signal:AbortSignal.timeout(4000)}).then(r=>process.exit(r.ok&&r.headers.get('content-type')?.includes('text/html')?0:1)).catch(()=>process.exit(1))"
CMD ["node", "scripts/start-vps.mjs"]
