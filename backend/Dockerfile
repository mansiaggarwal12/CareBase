FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm install --production

# Copy application source
COPY . .

# Create required directories
RUN mkdir -p uploads logs

# Expose port
EXPOSE 5000

# Start the server
CMD ["node", "server.js"]
