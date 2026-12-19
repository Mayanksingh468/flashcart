const { Queue, Worker } = require('bullmq');
const redis = require('../config/redis');

// For Queue:
const orderQueue = new Queue('orders', { connection: redis });

// For Worker:
const orderWorker = new Worker(
  'orders',
  async (job) => {
    // ...keep your existing job handler logic here...
  },
  { connection: redis }
);