# ---- Build stage ----
FROM node:22-alpine AS builder
WORKDIR /app

# Installer systemverktøy for bygg (canvas/ffi kan kreves)
RUN apk add --no-cache python3 make g++ git

COPY package*.json ./
# CI-install for deterministisk bygg
RUN npm ci

COPY . .

# Bygg. NB: NEXT_PUBLIC_*-variabler bakes inn i klient-bundelen på byggetidspunktet.
# env_file i docker-compose gjelder KUN ved kjøring, derfor må disse inn som build-args.
ARG GITHUB_SHA=unknown
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_APP_REGION=NO
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_APP_REGION=$NEXT_PUBLIC_APP_REGION
ENV NEXT_PUBLIC_BUILD_REVISION=$GITHUB_SHA
RUN npm run build

# ---- Runtime stage ----
FROM node:22-alpine AS runner
WORKDIR /app

# Chromium + avhengigheter (for PDF-generering; erstatter @sparticuz/chromium på serverless)
RUN apk add --no-cache chromium \
      nss freetype harfbuzz ca-certificates tini \
      && addgroup -S app && adduser -S app -G app

# Ikke last ned Chrome via puppeteer — bruk systemets chromium
ENV PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    NODE_ENV=production

COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./next.config.js

USER app
EXPOSE 3000

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
