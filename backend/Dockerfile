FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

FROM node:20-alpine
WORKDIR /app

RUN addgroup -S appgroup && adduser -S -D -H -u 1001 -G appgroup appuser

COPY --from=build /app /app

RUN npm install --omit=dev && npm cache clean --force

RUN chown -R appuser:appgroup /app

USER appuser

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

EXPOSE 3000
CMD ["node", "server.js"]
