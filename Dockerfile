
FROM node:18-alpine AS dependencies

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

RUN npx prisma generate

FROM node:18-alpine AS builder

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/prisma ./prisma

COPY . .

RUN npm run build

FROM node:18-alpine AS runner

WORKDIR /app



COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/prisma ./prisma

COPY --from=builder /app/dist ./dist

COPY package*.json ./

RUN mkdir -p /app/uploads/vehicles


EXPOSE 3000

CMD ["node", "dist/main"]