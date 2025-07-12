# ---------- Build stage ----------
FROM node:18-slim AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Clean trước khi build
RUN rm -rf .next node_modules

# Giảm giới hạn RAM Node để tránh OOM
ENV NODE_OPTIONS="--max_old_space_size=2048"

# Build
RUN npm run build

# ---------- Production stage ----------
FROM node:18-slim

WORKDIR /app

COPY --from=builder /app/.next .next
COPY --from=builder /app/public public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules node_modules

EXPOSE 3000
CMD ["npm", "start"]
