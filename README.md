# FlashCart Backend

High-reliability flash-sale order backend built with **Node.js**, **Express**, **MongoDB (Mongoose)**, **Redis (BullMQ)**, and **JWT authentication**.

## Architecture
- **Express API:** JWT auth, rate limiting, product/order routes, and 409 / 429 error handling.
- **Redis Cache-Aside:** Product reads cache in Redis and invalidate on stock/order mutations.
- **MongoDB Atomic Inventory:** Conditional stock decrements prevent overselling under concurrency.
- **Idempotency:** Idempotency-Key support ensures duplicate order requests do not create duplicate orders.
- **BullMQ Payment Worker (order-payments):** Processes charge-order jobs asynchronously with 3-attempt exponential backoff retries; on exhaustion, marks the order failed and refunds product stock.

## Setup
1. Install dependencies: npm install
2. Configure environment variables from .env.example (MongoDB URI, Redis config, JWT secret, optional PAYMENT_FAILURE_RATE).
3. Start MongoDB and Redis (optional): docker compose up -d

## Running
- API server: npm run dev
- Payment worker: npm run worker
- Inspect failed jobs: npm run jobs:failed

## Failure Simulation
Run PAYMENT_FAILURE_RATE=1 npm run worker to test retries, failed status, and stock refunds.
