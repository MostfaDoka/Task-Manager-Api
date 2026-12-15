# Task Manager API

A REST API for managing users and their tasks, built with Node.js, Express, PostgreSQL, Prisma, JWT, Redis, and Docker.

## Features

- User registration and login with password hashing and JWT authentication
- Task CRUD with per-user ownership
- Request validation with Zod
- Centralized error handling
- Task filtering, sorting, search, and pagination
- Redis caching for task-list responses with cache invalidation
- Automated tests with Vitest and Supertest
- Docker Compose setup for the API and Redis

## Requirements

- Node.js 24
- PostgreSQL
- Docker Desktop (for Redis / Compose)

## Setup

1. Clone the repository and install dependencies:

   ```bash
   npm ci
   ```

2. Create your local environment file from the example:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`. Update `DATABASE_URL` and `JWT_SECRET` with local values. Never commit `.env`.

3. Create the PostgreSQL database named in `DATABASE_URL`, then apply migrations:

   ```bash
   npx prisma migrate dev
   ```

4. Generate the Prisma Client if needed:

   ```bash
   npx prisma generate
   ```

5. Start Redis and the API using Docker Compose, or run Redis separately and start the API locally:

   ```bash
   docker compose up --build
   ```

   The Compose configuration expects PostgreSQL to be reachable from the API container through `host.docker.internal` in `DATABASE_URL`, and Redis through `redis://redis:6379`. For local Node execution, use `localhost` for Redis.

## Scripts

- `npm run dev` — start the API in watch mode
- `npm start` — start the API
- `npm test` — run Vitest
- `npm run test:db` — run tests using values from a local `.env.test` file

For database tests, create your own untracked `.env.test` with a dedicated test database URL and a test JWT secret. Do not reuse production credentials. The test database may be cleared by test setup.

## Health check

- `GET /health` — returns the API health status
- `GET /` — returns a basic API status response

## Environment variables

See `.env.example` for the required variable names. Keep real credentials in local environment files or your deployment platform's secret manager.
