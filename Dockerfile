FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN DATABASE_URL="postgresql://user:password@localhost:5432/task_manager" npx prisma generate

EXPOSE 3000

CMD ["npm", "run", "dev"]