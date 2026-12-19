# FlashCart Backend

**Live Demo:** https://flashcart-t2nk.onrender.com

High-reliability flash-sale order backend built with **Node.js**, **Express**, **MongoDB (Mongoose)**, **Redis (BullMQ)**, and **JWT authentication**, containerized with Docker and deployed on **Render**.

> **Note:** Hosted on Render's free tier, so the first request after inactivity may take ~50 seconds to wake up.

## Architecture
- **Express API:** JWT auth, rate limiting, product/order routes, and structured `409` / `429` error handling.
- **Redis Cache-Aside:** Product reads cache in Redis and invalidate on stock/order mutations.
- **MongoDB Atomic Inventory:** Conditional stock decrements prevent overselling under high concurrency.
- **Idempotency:** `Idempotency-Key` support ensures duplicate order requests do not create duplicate orders.
- **BullMQ Payment Worker (`order-payments`):** Processes charge-order jobs asynchronously with 3-attempt exponential backoff retries; on exhaustion, marks the order failed and refunds product stock.

## API Endpoints

| Method | Route | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Service health check & endpoint list | No |
| `POST` | `/auth/register` | Register a new user | No |
| `POST` | `/auth/login` | Log in and receive a JWT | No |
| `GET` | `/products` | List all products | No |
| `GET` | `/products/:id` | Get a single product by ID | No |
| `POST` | `/products` | Create a new product | Yes |
| `POST` | `/orders` | Place a new order | Yes |
| `GET` | `/orders/:id` | Get an order by ID | Yes |

## Quick Verification

```bash
# Health check
curl -s [https://flashcart-t2nk.onrender.com/](https://flashcart-t2nk.onrender.com/)

# List products
curl -s [https://flashcart-t2nk.onrender.com/products](https://flashcart-t2nk.onrender.com/products)