FROM node:24.20.0-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install --no-install-recommends -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install --global pnpm@11.24.0
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts --filter @biblia/api...
RUN pnpm --filter @biblia/contracts build && pnpm --filter @biblia/api db:generate
RUN pnpm --filter @biblia/api build
RUN pnpm --filter @biblia/api deploy --prod --legacy --ignore-scripts /runtime

FROM node:24.20.0-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /runtime ./
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]

