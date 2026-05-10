FROM oven/bun:1-alpine AS builder

RUN apk add --no-cache libc6-compat vips-dev

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

FROM oven/bun:1-alpine AS runner

RUN apk add --no-cache libc6-compat vips-dev

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

COPY --from=builder /app/package.json ./
COPY --from=builder /app/bun.lock ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

RUN bun install --production --frozen-lockfile

EXPOSE 3000

CMD ["bun", "run", "start"]
