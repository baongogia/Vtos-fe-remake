# ---------- Base Build Stage ----------
FROM node:18-bullseye AS base

WORKDIR /app

# Copy package files first for layer cache optimization
COPY package*.json ./

# Install dependencies
RUN npm ci --prefer-offline --no-audit

# ---------- Build Stage ----------
FROM base AS builder

# Copy all source code
COPY . .

# Cài biến môi trường để tránh OOM
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max_old_space_size=4096"

# Build Next.js
RUN npm run build

# ---------- Production Stage ----------
FROM node:18-bullseye AS runner

WORKDIR /app

# Copy only necessary files
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/next.config.js ./

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
