const Redis = require('ioredis');

let isConnected = false;
const memoryCache = new Map();

let redisClient = null;

try {
  redisClient = new Redis({
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    connectTimeout: 2000,
    maxRetriesPerRequest: 1,
    retryStrategy: () => null, // Disable infinite reconnect retry storm
    lazyConnect: true,
  });

  redisClient.connect().then(() => {
    isConnected = true;
    console.log('Connected to Redis');
  }).catch(() => {
    console.log('Redis server not found locally — using in-memory cache fallback');
  });

  redisClient.on('connect', () => {
    isConnected = true;
    console.log('Connected to Redis');
  });

  redisClient.on('error', () => {
    isConnected = false;
  });
} catch (e) {
  console.log('Redis client init error — using in-memory cache');
}

const safeRedis = {
  isConnected: () => isConnected,

  async get(key) {
    if (isConnected && redisClient) {
      try {
        return await redisClient.get(key);
      } catch (err) {
        isConnected = false;
      }
    }
    const item = memoryCache.get(key);
    if (!item) return null;
    if (item.expiry && Date.now() > item.expiry) {
      memoryCache.delete(key);
      return null;
    }
    return item.val;
  },

  async set(key, val, mode, duration) {
    if (isConnected && redisClient) {
      try {
        return await redisClient.set(key, val, mode, duration);
      } catch (err) {
        isConnected = false;
      }
    }
    const expiry = (mode === 'EX' && duration) ? Date.now() + (duration * 1000) : null;
    memoryCache.set(key, { val, expiry });
    return 'OK';
  },

  async del(key) {
    if (isConnected && redisClient) {
      try {
        return await redisClient.del(key);
      } catch (err) {
        isConnected = false;
      }
    }
    memoryCache.delete(key);
    return 1;
  }
};

module.exports = safeRedis;
