const productRepo = require('../repositories/productRepository');
const orderRepo = require('../repositories/orderRepository');

async function createOrder({ userId, productId, quantity, idempotencyKey }) {
  const qty = Number(quantity);
  if (!productId || !Number.isInteger(qty) || qty < 1) {
    const err = new Error('productId and positive integer quantity are required');
    err.status = 400;
    throw err;
  }

  const existing = await orderRepo.findOrderByIdempotencyKey(idempotencyKey);
  if (existing) {
    return existing;
  }

  const product = await productRepo.findProductById(productId);
  if (!product) {
    const err = new Error('Product not found');
    err.status = 404;
    throw err;
  }

  const reserved = await productRepo.decrementStockAtomic(productId, qty);
  if (!reserved) {
    const err = new Error('Insufficient stock');
    err.status = 409;
    throw err;
  }

  try {
    return await orderRepo.createOrder({
      userId,
      productId,
      quantity: qty,
      totalPrice: product.price * qty,
      idempotencyKey,
      status: 'pending',
    });
  } catch (err) {
    if (err.code === 11000) {
      await productRepo.incrementStock(productId, qty);
      const duplicate = await orderRepo.findOrderByIdempotencyKey(idempotencyKey);
      if (duplicate) return duplicate;
    }
    await productRepo.incrementStock(productId, qty);
    throw err;
  }
}

async function getOrderById(orderId, userId) {
  return orderRepo.findOrderByIdAndUser(orderId, userId);
}

module.exports = {
  createOrder,
  getOrderById,
};