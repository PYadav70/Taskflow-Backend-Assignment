FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY prisma ./prisma
COPY prisma.config.ts ./

COPY lib ./lib
COPY src ./src

EXPOSE 4000

CMD ["npm", "run", "dev"]