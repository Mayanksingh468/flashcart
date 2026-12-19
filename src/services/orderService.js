const orderRepository = require('../repositories/orderRepository');
const productRepository = require('../repositories/productRepository');
const { invalidateProductCache } = require('./productService');
const { enqueueOrderPayment } = require('../queues/orderQueue');

async function createOrder({ userId, productId, quantity, idempotencyKey }) {
  const qty = Number(quantity);
  if (!productId || !Number.isInteger(qty) || qty <= 0) {
    const err = new Error('Invalid productId or quantity');
    err.statusCode = 400;
    throw err;
  }

  const existing = await orderRepository.findOrderByIdempotencyKey(idempotencyKey);
  if (existing) {
    return existing;
  }

  const product = await productRepository.decrementStockAtomic(productId, qty);
  if (!product) {
    const err = new Error('Insufficient stock');
    err.statusCode = 409;
    throw err;
  }

  await invalidateProductCache(productId);

  const totalPrice = Number(product.price) * qty;

  let order;
  try {
    order = await orderRepository.createOrder({
      userId,
      productId,
      quantity: qty,
      totalPrice,
      idempotencyKey,
      status: 'pending',
    });
  } catch (err) {
    if (err && err.code === 11000) {
      const dup = await orderRepository.findOrderByIdempotencyKey(idempotencyKey);
      if (dup) return dup;
    }
    throw err;
  }

  await enqueueOrderPayment({
    orderId: String(order._id),
    userId: String(userId),
    productId: String(productId),
    quantity: qty,
    amount: totalPrice,
  });

  return order;
}

async function getOrderById(orderId, userId) {
  return orderRepository.findOrderByIdAndUser(orderId, userId);
}

module.exports = {
  createOrder,
  getOrderById,
};