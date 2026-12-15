# Stage 1: install every dependency and compile shared and server
FROM node:22-slim AS build
# Prisma needs OpenSSL to pick its query engine
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

# Manifests before sources, so the install layer stays cached when only the code changes
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY client/package.json client/
COPY shared/package.json shared/
COPY server/package.json server/
# The schema is needed by the postinstall script (prisma generate)
COPY server/prisma server/prisma
RUN pnpm install --frozen-lockfile --filter @inkflow/server...

COPY tsconfig.base.json ./
COPY shared shared
COPY server server
# pnpm deploy builds a standalone server folder with production dependencies only
RUN pnpm --filter @inkflow/shared build \
  && pnpm --filter @inkflow/server build \
  && pnpm --filter @inkflow/server deploy --prod /prod/server

# Stage 2: runtime image with the compiled code and production dependencies only
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /prod/server ./
USER node
EXPOSE 3000
# Apply pending migrations, then start the API
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/server.js"]
