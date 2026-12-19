const Redis = require('ioredis');

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const useTls = redisUrl.startsWith('rediss://');

const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: null, // required for BullMQ
  enableReadyCheck: false,
  ...(useTls ? { tls: {} } : {}),
});

module.exports = redis;