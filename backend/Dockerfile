# ----------------------------
# Build stage
# ----------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests only (cache-friendly)
COPY package*.json ./

# Install prod dependencies deterministically
RUN npm ci --omit=dev

# Copy source code
COPY . .

# ----------------------------
# Runtime stage
# ----------------------------
FROM node:20-alpine

# Create non-root user (security best practice)
RUN addgroup -S nodejs && adduser -S nodejs -G nodejs

WORKDIR /app

# Copy node_modules and app from builder
COPY --from=builder /app /app

# Set ownership
RUN chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3000

# Health check (EKS-friendly)
HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', r => process.exit(r.statusCode === 200 ? 0 : 1))"

# Start app
CMD ["node", "src/server.js"]
