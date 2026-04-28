# tsc does not resolve @/ path aliases at runtime — tsx handles them via tsconfig.json
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src

EXPOSE 1717

CMD ["npx", "tsx", "src/index.ts"]
