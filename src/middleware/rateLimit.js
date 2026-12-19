const redis = require('../config/redis');

function createRateLimiter({ keyPrefix, limit, windowSeconds }) {
  return async (req, res, next) => {
    try {
      const actor = req.user?.id || req.ip;
      const key = `rl:${keyPrefix}:${actor}`;
      const count = await redis.incr(key);

      if (count === 1) {
        await redis.expire(key, windowSeconds);
      }

      if (count > limit) {
        const ttl = await redis.ttl(key);
        return res.status(429).json({
          error: 'Too many requests',
          retryAfterSeconds: Math.max(ttl, 1),
        });
      }

      return next();
    } catch (err) {
      // Fail open if Redis is briefly unavailable so orders aren't hard-blocked
      return next();
    }
  };
}

module.exports = { createRateLimiter };