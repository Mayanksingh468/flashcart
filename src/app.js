const express = require('express');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

// Root health & API overview route (for recruiters / uptime checks)
app.get('/', (_req, res) => {
  res.json({
    service: 'FlashCart API',
    status: 'ok',
    endpoints: [
      'POST /auth/register',
      'POST /auth/login',
      'GET /products',
      'GET /products/:id',
      'POST /products (auth)',
      'POST /orders (auth)',
      'GET /orders/:id (auth)',
    ],
  });
});

app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);

app.use(errorHandler);

module.exports = app;