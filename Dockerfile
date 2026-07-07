FROM node:20-slim AS builder

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

FROM node:20-slim AS runner

RUN addgroup --system --gid 1001 budgetnest && \
    adduser --system --uid 1001 budgetnest

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/src/generated ./src/generated
COPY --from=builder /app/prisma ./prisma

USER budgetnest

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
