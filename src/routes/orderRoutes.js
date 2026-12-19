const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');
const { createOrder, getOrderById } = require('../services/orderService');

const router = express.Router();

const orderRateLimit = createRateLimiter({
  keyPrefix: 'orders',
  limit: 10,
  windowSeconds: 60,
});

router.post('/', requireAuth, orderRateLimit, async (req, res, next) => {
  try {
    const idempotencyKey = req.header('Idempotency-Key');
    if (!idempotencyKey) {
      return res.status(400).json({ error: 'Missing Idempotency-Key header' });
    }

    const order = await createOrder({
      userId: req.user.id,
      productId: req.body.productId,
      quantity: req.body.quantity,
      idempotencyKey,
    });
    return res.status(201).json(order);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id, req.user.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    return res.json(order);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;