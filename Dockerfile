# ── Build stage ───────────────────────────────────────────────
FROM node:lts-alpine3.22 AS builder
WORKDIR /app

RUN apk upgrade --no-cache
RUN npm install -g pnpm

# VITE_BACKEND_URL is baked into the JS bundle at build time by Vite.
# Pass it with: docker build --build-arg VITE_BACKEND_URL=https://... .
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# ── Production stage ──────────────────────────────────────────
FROM nginx:stable-alpine AS runner

RUN apk upgrade --no-cache
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
