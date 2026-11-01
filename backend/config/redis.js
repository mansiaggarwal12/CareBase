const Redis = require('ioredis');

let redisClient = null;

// Only connect to Redis if host is configured
if (process.env.REDIS_HOST) {
  redisClient = new Redis({
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: process.env.REDIS_PORT || 6379,
    // Disable retry if Redis is not available (prevents crash)
    lazyConnect: true,
    retryStrategy: () => null,
  });

  redisClient.on('connect', () => {
    console.log('Redis connected');
  });

  redisClient.on('error', (err) => {
    console.warn('Redis not available — caching disabled:', err.message);
    redisClient = null;
  });
}

// Cache helper: get data (returns null if Redis not available)
const getCache = async (key) => {
  if (!redisClient) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

// Cache helper: set data with TTL in seconds
const setCache = async (key, data, ttlSeconds = 60) => {
  if (!redisClient) return;
  try {
    await redisClient.setex(key, ttlSeconds, JSON.stringify(data));
  } catch {
    // Silently fail — caching is optional
  }
};

// Cache helper: delete a key
const deleteCache = async (key) => {
  if (!redisClient) return;
  try {
    await redisClient.del(key);
  } catch {
    // Silently fail
  }
};

module.exports = { getCache, setCache, deleteCache };
