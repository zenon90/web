# Zenon — static site served by a tiny dependency-free Node server.
FROM node:26-alpine

WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000

# Refresh OS packages inside the image before dropping privileges.
RUN echo "os-refresh 2026-12-08" && apk upgrade --no-cache

COPY --chown=node:node . .

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
