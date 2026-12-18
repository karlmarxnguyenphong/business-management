# --- Bước build: cài thư viện (better-sqlite3 cần trình biên dịch nếu không có bản dựng sẵn cho ARM)
FROM node:20-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# --- Bước chạy: chỉ giữ những gì cần thiết
FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    DB=/data/data.db \
    TRUST_PROXY=1 \
    COOKIE_SECURE=1
COPY --from=build /app/node_modules ./node_modules
COPY package.json server.js import-*.js ./
COPY public ./public
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 3000
CMD ["node", "server.js"]
