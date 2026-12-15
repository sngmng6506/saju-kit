FROM node:24-alpine
WORKDIR /app
COPY deploy/mcp/package.json ./deploy/mcp/package.json
RUN cd deploy/mcp && npm install --omit=dev --no-audit --no-fund && npm cache clean --force
COPY package.json ./package.json
COPY src ./src
COPY deploy/mcp/*.mjs ./deploy/mcp/
ENV NODE_ENV=production
USER node
RUN node --test deploy/mcp/smoke.test.mjs
EXPOSE 8080
CMD ["node","deploy/mcp/server.mjs"]
