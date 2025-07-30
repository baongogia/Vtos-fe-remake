# ---------- Build stage ----------
FROM node:18-slim AS builder

WORKDIR /app

# Install all dependencies for build
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# Copy source code (excluding .next, node_modules via .dockerignore)
COPY . .

# Clean any existing build artifacts
RUN rm -rf .next

# Build with optimized settings
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max_old_space_size=4096"
RUN npm run build

# ---------- Production stage ----------
FROM node:18-slim AS production

WORKDIR /app

# Copy built application
COPY --from=builder /app/.next .next
COPY --from=builder /app/public public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules node_modules
COPY --from=builder /app/.env .env

EXPOSE 3000
CMD ["npm", "start"]
