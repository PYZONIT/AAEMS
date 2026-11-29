# Production image for the Next.js site (standalone output, see next.config.ts).
# Built by docker-compose.yml at the repo root; can also be built on its own:
#   docker build -t aaems-frontend --build-arg NEXT_PUBLIC_API_URL=/api/v1 frontend

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Where the browser sends forms. Inlined into the client bundle at build time, so it is a build argument.
# "/api/v1" = same origin, through the nginx service in docker-compose.yml.
ARG NEXT_PUBLIC_API_URL=/api/v1
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# CMS_API_URL is deliberately unset here: pages prerender from src/data and read the CMS at runtime.
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
