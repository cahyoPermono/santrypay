# SantryPay 💳
**Modern Cashless Payment System for Islamic Boarding Schools (Pesantren)**

SantryPay is a comprehensive ecosystem designed to digitize financial transactions within the school environment. It enables students to pay using NFC cards, parents to monitor balances and top-up via app, and merchants to accept payments easily.

## 🚀 Ecosystem Overview

This monorepo contains the following components:

| Component | Directory | Tech Stack | Description |
| :--- | :--- | :--- | :--- |
| **Backend API** | `/backend` | NestJS, Prisma, PostgreSQL, Redis | Centralized API, auth, transactions, and background jobs. |
| **Web Admin** | `/web-admin` | React, Vite, Tailwind, ShadcnUI | Dashboard for school admins to manage students, pair cards, and approve top-ups. |
| **Mobile Merchant** | `/mobile_merchant` | Flutter (Android/iOS) | App for canteen/shop owners to accept payments via NFC. |
| **Mobile Parent** | `/mobile_parent` | Flutter (Android/iOS) | App for parents/students to check balance, history, and request top-ups. |

## 🛠️ Prerequisites

- **Docker & Docker Compose**: For Database (Postgres) and Redis.
- **Node.js**: v18+ (For Backend and Web Admin).
- **Flutter SDK**: v3.x (For Mobile Apps).
- **JDK**: Java 17+ (Required for Android Builds).

## ⚡ Quick Start

### 1. Start Infrastructure
Run the database and Redis services:

```bash
docker-compose up -d
```

### 2. Setup Backend
Initialize the database and start the server:

```bash
cd backend
pnpm install
npx prisma migrate dev  # Creates tables
npx ts-node prisma/seed.ts # Seeds initial data (Schools, Admin, Merchants)
pnpm run start:dev
```
*Backend runs on `http://localhost:3000`*

### 3. Start Web Admin
```bash
cd web-admin
pnpm install
npm run dev
```
*Web Admin runs on `http://localhost:5173`*

### 4. Run Mobile Apps
Connect a device or start an emulator/simulator:

**Merchant App:**
```bash
cd mobile_merchant
flutter pub get
flutter run
```

**Parent App:**
```bash
cd mobile_parent
flutter pub get
flutter run
```

## 🔐 Credentials (Seeded Data)

- **Web Admin**: No auth currently (Development Mode).
- **Merchant App Login**:
  - **School Code**: `SCH001`
  - **Username**: `kantin_siti`
  - **Password**: `password123`
- **Parent App Login**:
  - **NIS**: `123456`
  - **Phone**: `08123456789`

## 📄 Documentation
For the complete end-to-end flow of how the system works, please read [FLOW.md](./flow.md).
