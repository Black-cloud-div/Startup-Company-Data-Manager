# ─── Build stage ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .

# Build with the backend URL baked in (override at build time if needed)
ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

# ─── Production stage ─────────────────────────────────────────────────────────
FROM nginxinc/nginx-unprivileged:1.27-alpine

# Remove default nginx static content
# (Must switch to root temporarily to modify /usr/share/nginx/html)
USER root
RUN rm -rf /usr/share/nginx/html/*

# Copy built React app
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx config for client-side routing (React Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Revert to non-root user
USER nginx

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
