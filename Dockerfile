# Stage 1: Build Frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Backend
FROM node:22-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
RUN npm run build

# Stage 3: Production Runtime (hosts both Backend API & Frontend SPA)
FROM node:22-alpine AS runner
WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --omit=dev && npm install tsx drizzle-kit

ENV NODE_ENV=production
ENV PORT=8000

COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=backend-builder /app/backend/src ./src
COPY --from=backend-builder /app/backend/drizzle.config.ts ./drizzle.config.ts
COPY --from=frontend-builder /app/frontend/dist ./public

EXPOSE 8000
CMD ["sh", "-c", "npx drizzle-kit push --force && npm run db:admin-seed && npm run db:seed-roles && npm run db:seed-departments && node --import tsx dist/index.js"]
