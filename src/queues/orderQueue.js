const { Queue } = require('bullmq');

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const parsed = new URL(redisUrl);

const connection = {
  host: parsed.hostname,
  port: Number(parsed.port || 6379),
  password: parsed.password || undefined,
};

const orderQueue = new Queue('order-payments', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
});

async function enqueueOrderPayment(payload) {
  return orderQueue.add('charge-order', payload, {
    jobId: `order-${payload.orderId}`,
  });
}

module.exports = {
  orderQueue,
  enqueueOrderPayment,
  connection,
};