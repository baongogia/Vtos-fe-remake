# ---------- Build stage ----------
FROM node:18-slim AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Clean cache nếu có
RUN rm -rf .next/cache

# Build
ENV NODE_OPTIONS="--max_old_space_size=6096"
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
