# ─── Сборка ──────────────────────────────────────────────
FROM oven/bun:1 AS build

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS="--max-old-space-size=4096"

# Кешируем установку зависимостей
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

# Копируем исходный код
COPY . .

# Собираем проект (output: "standalone" включён в next.config.mjs)
RUN bun run build

# ─── Запуск ──────────────────────────────────────────────
FROM node:24-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Standalone-сервер Next.js (включает только нужные node_modules)
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

# Статика и данные каталога (читаются через fs в runtime)
COPY --from=build /app/public ./public
COPY --from=build /app/src/data ./src/data

EXPOSE 3000

CMD ["node", "server.js"]
