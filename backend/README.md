# SantryPay Backend ⚙️

The core API service powered by **NestJS**. It handles authentication, transaction processing (with locking mechanisms), communication with the database, and job queues.

## Tech Stack
- **Framework**: NestJS
- **Database**: PostgreSQL (via Prisma ORM)
- **Caching/Queues**: Redis (via BullMQ)
- **Language**: TypeScript

## Key Modules
- `AuthModule`: Merchant login (JWT) and Parent Login.
- `TransactionsModule`: Handles purchases (atomic), top-ups, and history.
- `CardsModule`: NFC Card management and pairing.
- `NotificationsModule`: Async notifications via BullMQ.

## Setup & Run

1. **Environment Variables**:
   Copy `.env.example` to `.env` (or use defaults):
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/santrypay?schema=public"
   REDIS_HOST="localhost"
   REDIS_PORT=6379
   JWT_SECRET="secret"
   ```

2. **Run Migrations & Seed**:
   ```bash
   npx prisma migrate dev
   npx ts-node prisma/seed.ts
   ```

3. **Start Server**:
   ```bash
   pnpm start:dev
   ```
