# Stage 1: Backend Dockerfile
# Chapter 8 — Docker, Dockerfile

FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy package files first (layer caching)
COPY package*.json ./

# Install production dependencies only
RUN npm install --omit=dev

# Copy rest of backend source
COPY . .

# Create uploads and logs directories
RUN mkdir -p uploads logs

# Expose the application port
EXPOSE 5000

# Start the server
CMD ["node", "server.js"]
