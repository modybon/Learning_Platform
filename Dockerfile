FROM node:24-bookworm-slim
WORKDIR /app
RUN chown node:node /app && mkdir node_modules && chown node:node node_modules
USER node
EXPOSE 5173
CMD ["sh", "-c", "npm install --no-audit --no-fund && npm run dev"]
