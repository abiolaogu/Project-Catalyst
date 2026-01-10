# Legacy Brivas API - Dockerfile
# Node.js Express API

FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json yarn.lock* ./
RUN npm install --production || yarn install --production

# Copy source
COPY . .

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "app.js"]
