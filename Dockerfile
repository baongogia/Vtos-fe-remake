# 1️⃣ Base image nhẹ hơn
FROM node:18-slim AS builder

WORKDIR /app

# 2️⃣ Copy chỉ package trước để tận dụng cache
COPY package*.json ./

# Cài production deps + build
RUN npm ci

# 3️⃣ Copy source sau để tránh rebuild lại nếu package không đổi
COPY . .

# Tăng bộ nhớ giới hạn cho build
RUN NODE_OPTIONS=--max_old_space_size=4096 npm run build

# 4️⃣ Production image
FROM node:18-slim

WORKDIR /app

# Copy only needed files from builder
COPY --from=builder /app ./

EXPOSE 3000
CMD ["npm", "start"]
