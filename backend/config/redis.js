import Redis from 'ioredis';
import logger from '../utils/logger.js';

let redisClient = null;

if (process.env.REDIS_URL) {
  try {
    redisClient = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 5000,
      enableOfflineQueue: false,
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected successfully');
    });

    redisClient.on('error', (err) => {
      logger.warn(`Redis connection error: ${err.message}. Caching disabled.`);
      redisClient = null;
    });

    await redisClient.connect().catch((err) => {
      logger.warn(`Redis failed to connect: ${err.message}. Caching disabled.`);
      redisClient = null;
    });
  } catch (err) {
    logger.warn(`Redis initialization error: ${err.message}. Caching disabled.`);
    redisClient = null;
  }
} else {
  logger.warn('REDIS_URL not set. Caching disabled.');
}

export default redisClient;
