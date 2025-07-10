# ---------- Build stage ----------
FROM node:18-slim AS builder

WORKDIR /app

# Chỉ copy file cần thiết trước để tận dụng cache
COPY package*.json ./
RUN npm ci

# Sau khi cài deps mới copy source
COPY . .

# Tăng RAM để tránh OOM nếu cần
ENV NODE_OPTIONS="--max_old_space_size=4096"
RUN npm run build

# ---------- Production stage ----------
FROM node:18-slim

WORKDIR /app

# Chỉ copy cần thiết từ build stage
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./

EXPOSE 3000
CMD ["npm", "start"]
