# Car Shop API

REST API for a car selling platform.

**Stack:** NestJS, PostgreSQL, Prisma ORM, JWT, Swagger, Docker

## Run with Docker (recommended)

```bash
docker-compose up --build
```


## Local setup

```bash
# 1. Install dependencies
npm install

# 2. Copy .env.example to .env and fill in the variables
cp .env.example .env

# 3. Apply migrations
npx prisma migrate deploy

# 4. Generate Prisma client
npx prisma generate

# 5. Start in dev mode
npm run start:dev
```

API: `http://localhost:3000`
Swagger: `http://localhost:3000/api/docs`
