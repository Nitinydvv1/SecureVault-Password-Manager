# Use specific LTS Node Alpine image
FROM node:20-alpine

# Set production environment
ENV NODE_ENV=production
ENV PORT=5000

# Create application directory and set permissions
WORKDIR /usr/src/app

# Copy package manifests
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy application source code with correct node user ownership
COPY --chown=node:node . .

# Run as non-root user for container hardening
USER node

# Expose backend internal port
EXPOSE 5000

# Container healthcheck monitoring endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:5000/health || exit 1

# Start server
CMD ["node", "server.js"]
