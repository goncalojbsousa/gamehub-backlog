# Game9K: production image for container hosts (Spaceship Hyperlift and similar).
# Build:  docker build -t game9k .
# Run:    docker run -p 8080:8080 --env-file .env game9k
# Secrets (DATABASE_URL, AUTH_SECRET, ...) are runtime environment variables, never build args.

FROM node:22-bookworm-slim AS base
# Prisma's query engine needs OpenSSL.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund

FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_OUTPUT=standalone
# Public (not secret) values that Next.js bakes into the browser bundle at build time.
ARG NEXT_PUBLIC_VAPID_PUBLIC_KEY=
ARG NEXT_PUBLIC_STEAM_AUTH_ENABLED=
ENV NEXT_PUBLIC_VAPID_PUBLIC_KEY=$NEXT_PUBLIC_VAPID_PUBLIC_KEY
ENV NEXT_PUBLIC_STEAM_AUTH_ENABLED=$NEXT_PUBLIC_STEAM_AUTH_ENABLED
# Keep the build inside small builders' memory.
ENV NODE_OPTIONS=--max-old-space-size=3072
RUN npm run build

FROM base AS run
WORKDIR /app
ENV NODE_ENV=production
# Hyperlift sends traffic to 8080 unless PORT is changed in its environment variables.
ENV PORT=8080
ENV HOSTNAME=0.0.0.0
# A 0.5 GiB container: keep the heap well under it.
ENV NODE_OPTIONS=--max-old-space-size=384
RUN groupadd --system --gid 1001 app && useradd --system --uid 1001 --gid app app
COPY --from=build --chown=app:app /app/public ./public
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
USER app
EXPOSE 8080
CMD ["node", "server.js"]
