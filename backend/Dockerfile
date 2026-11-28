# Use lightweight Node.js 22 Alpine Linux image
FROM node:22-alpine

# Set working directory inside the container
WORKDIR /app

# Copy dependency manifests first for better Docker layer caching
COPY package*.json ./

# Install exact dependencies from package-lock.json
RUN npm ci

# Copy Prisma schema and config, then generate Prisma Client
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" npx prisma generate

# Copy the rest of the backend source code
COPY . .

# Expose Express server port
EXPOSE 5000

# Apply pending database migrations and start the server
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]