# Use Node.js LTS version
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Avoid running Prisma generate in postinstall during npm ci (schema not yet copied)
ENV PRISMA_SKIP_POSTINSTALL=1

# Copy package files
COPY package*.json ./

# Install all dependencies (dev included) so Prisma CLI is available
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Remove dev dependencies to slim the image
RUN npm prune --omit=dev

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Change ownership of the app directory
RUN chown -R nodejs:nodejs /app
USER nodejs

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["npm", "start"]
