require('dotenv').config();
const mongoose = require('mongoose');
const { Worker } = require('bullmq');
const { connection } = require('../queues/orderQueue');
const { MockPaymentGateway } = require('../gateways/paymentGateway');
const orderRepository = require('../repositories/orderRepository');
const productRepository = require('../repositories/productRepository');
const { invalidateProductCache } = require('../services/productService');

const failureRate = Number(process.env.PAYMENT_FAILURE_RATE || 0);
const paymentGateway = new MockPaymentGateway({ failureRate });

async function connectMongo() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    throw new Error('Missing MongoDB connection string in environment');
  }
  await mongoose.connect(uri);
  console.log('Worker: MongoDB connected');
}

async function refundStock(productId, quantity) {
  if (typeof productRepository.incrementStock === 'function') {
    await productRepository.incrementStock(productId, quantity);
  } else {
    const Product = require('../models/Product');
    await Product.findByIdAndUpdate(productId, { $inc: { stock: quantity } });
  }
  await invalidateProductCache(productId);
}

async function startWorker() {
  await connectMongo();

  const worker = new Worker(
    'order-payments',
    async (job) => {
      const { orderId, userId, amount } = job.data;

      const chargeResult = await paymentGateway.charge({
        _id: orderId,
        userId,
        amount,
      });

      if (!chargeResult || chargeResult.status !== 'succeeded') {
        throw new Error('Payment gateway declined charge');
      }

      await orderRepository.updateOrderStatus(orderId, 'paid');
      return { orderId, status: 'paid', transactionId: chargeResult.transactionId };
    },
    { connection, concurrency: 5 }
  );

  worker.on('failed', async (job, err) => {
    if (!job) return;
    const maxAttempts = job.opts.attempts || 1;
    const isFinalAttempt = job.attemptsMade >= maxAttempts;

    console.error(
      `Worker: job ${job.id} failed (attempt ${job.attemptsMade}/${maxAttempts}):`,
      err.message
    );

    if (isFinalAttempt) {
      const { orderId, productId, quantity } = job.data;
      await orderRepository.updateOrderStatus(orderId, 'failed');
      await refundStock(productId, quantity);
      console.log(`Worker: marked order ${orderId} failed and refunded ${quantity} stock`);
    }
  });

  worker.on('ready', () => {
    console.log('Worker: order-payments queue ready');
  });
}

startWorker().catch((err) => {
  console.error('Worker failed to start:', err);
  process.exit(1);
});