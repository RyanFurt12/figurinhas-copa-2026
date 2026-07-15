FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY server.js ./

# Cria a pasta de dados com permissões corretas
RUN mkdir -p /app/data && chown -R node:node /app

USER node

EXPOSE 3001

CMD ["node", "server.js"]
