FROM node:24-alpine
WORKDIR /app
COPY deploy/mcp/package.json deploy/mcp/package-lock.json ./deploy/mcp/
RUN cd deploy/mcp && npm ci --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY package.json ./package.json
COPY src ./src
COPY deploy/mcp/*.mjs ./deploy/mcp/
ENV NODE_ENV=production
USER node
RUN node --test deploy/mcp/smoke.mjs
EXPOSE 8080
CMD ["node","deploy/mcp/server.mjs"]
