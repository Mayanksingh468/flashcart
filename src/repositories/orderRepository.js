const Order = require('../models/Order');

async function findOrderByIdempotencyKey(idempotencyKey) {
  return Order.findOne({ idempotencyKey }).lean();
}

async function createOrder(data) {
  return Order.create(data);
}

async function findOrderByIdAndUser(orderId, userId) {
  return Order.findOne({ _id: orderId, userId }).lean();
}

async function updateOrderStatus(orderId, status) {
  return Order.findByIdAndUpdate(orderId, { status }, { returnDocument: 'after' }).lean();
}

module.exports = {
  findOrderByIdempotencyKey,
  createOrder,
  findOrderByIdAndUser,
  updateOrderStatus,
};