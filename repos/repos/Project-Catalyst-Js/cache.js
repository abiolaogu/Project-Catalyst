/**
 * PROJECT CATALYST v4.0 - Cache Module
 * JavaScript/Node.js Implementation
 * 
 * Redis cache client and utilities
 */

const redis = require('redis');
const config = require('./config');
const { Logger } = require('./logger');

const logger = new Logger('cache');

/**
 * Cache Manager
 */
class CacheManager {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.hitCount = 0;
    this.missCount = 0;
    this.operationCount = 0;
  }

  /**
   * Initialize Redis connection
   */
  async initialize() {
    try {
      logger.info('Initializing Redis cache', {
        host: config.redis.host,
        port: config.redis.port,
        database: config.redis.database,
      });

      this.client = redis.createClient({
        socket: {
          host: config.redis.host,
          port: config.redis.port,
          reconnectStrategy: (retries) => {
            const delay = Math.min(retries * 50, 2000);
            logger.debug(`Redis reconnect attempt ${retries}, delay: ${delay}ms`);
            return delay;
          },
        },
        password: config.redis.password,
        db: config.redis.database,
        maxRetriesPerRequest: null,
        enableReadyCheck: true,
        enableOfflineQueue: true,
      });

      this.client.on('error', (err) => {
        logger.error('Redis error', err);
      });

      this.client.on('connect', () => {
        logger.info('Redis connected');
      });

      this.client.on('ready', () => {
        logger.info('Redis ready');
        this.isConnected = true;
      });

      this.client.on('reconnecting', () => {
        logger.warn('Redis reconnecting');
      });

      this.client.on('end', () => {
        logger.info('Redis connection ended');
        this.isConnected = false;
      });

      await this.client.connect();
      const pong = await this.client.ping();

      logger.info('Redis cache initialized successfully', { pong });

      return true;
    } catch (err) {
      logger.error('Failed to initialize cache', err);
      throw err;
    }
  }

  /**
   * Get value from cache
   */
  async get(key) {
    const startTime = Date.now();

    try {
      const value = await this.client.get(key);
      const duration = Date.now() - startTime;

      this.operationCount++;

      if (value) {
        this.hitCount++;
        logger.debug('Cache hit', { key, duration: `${duration}ms` });
        return JSON.parse(value);
      } else {
        this.missCount++;
        logger.debug('Cache miss', { key, duration: `${duration}ms` });
        return null;
      }
    } catch (err) {
      logger.error('Cache get error', err, { key });
      return null;
    }
  }

  /**
   * Set value in cache
   */
  async set(key, value, ttl = 3600) {
    const startTime = Date.now();

    try {
      await this.client.setEx(key, ttl, JSON.stringify(value));
      const duration = Date.now() - startTime;

      this.operationCount++;

      logger.debug('Value cached', { key, ttl, duration: `${duration}ms` });

      return true;
    } catch (err) {
      logger.error('Cache set error', err, { key });
      return false;
    }
  }

  /**
   * Delete value from cache
   */
  async delete(key) {
    try {
      await this.client.del(key);
      this.operationCount++;
      logger.debug('Cache value deleted', { key });
      return true;
    } catch (err) {
      logger.error('Cache delete error', err, { key });
      return false;
    }
  }

  /**
   * Delete multiple values
   */
  async deleteMany(keys) {
    try {
      if (keys.length === 0) return true;

      await this.client.del(keys);
      this.operationCount++;

      logger.debug('Multiple cache values deleted', { count: keys.length });

      return true;
    } catch (err) {
      logger.error('Cache delete many error', err, { count: keys.length });
      return false;
    }
  }

  /**
   * Clear all cache
   */
  async clear() {
    try {
      await this.client.flushDb();
      this.operationCount++;
      logger.info('Cache cleared');
      return true;
    } catch (err) {
      logger.error('Cache clear error', err);
      return false;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key) {
    try {
      const exists = await this.client.exists(key);
      return exists === 1;
    } catch (err) {
      logger.error('Cache exists error', err, { key });
      return false;
    }
  }

  /**
   * Get TTL of key
   */
  async getTTL(key) {
    try {
      const ttl = await this.client.ttl(key);
      return ttl;
    } catch (err) {
      logger.error('Cache TTL error', err, { key });
      return -1;
    }
  }

  /**
   * Set TTL for key
   */
  async setTTL(key, ttl) {
    try {
      await this.client.expire(key, ttl);
      return true;
    } catch (err) {
      logger.error('Cache set TTL error', err, { key, ttl });
      return false;
    }
  }

  /**
   * Increment counter
   */
  async increment(key, amount = 1) {
    try {
      const result = await this.client.incrBy(key, amount);
      return result;
    } catch (err) {
      logger.error('Cache increment error', err, { key });
      return null;
    }
  }

  /**
   * Decrement counter
   */
  async decrement(key, amount = 1) {
    try {
      const result = await this.client.decrBy(key, amount);
      return result;
    } catch (err) {
      logger.error('Cache decrement error', err, { key });
      return null;
    }
  }

  /**
   * Push to list
   */
  async pushList(key, values) {
    try {
      const result = await this.client.rPush(key, values);
      return result;
    } catch (err) {
      logger.error('Cache push list error', err, { key });
      return null;
    }
  }

  /**
   * Get list
   */
  async getList(key, start = 0, stop = -1) {
    try {
      const result = await this.client.lRange(key, start, stop);
      return result;
    } catch (err) {
      logger.error('Cache get list error', err, { key });
      return [];
    }
  }

  /**
   * Set hash
   */
  async setHash(key, fields) {
    try {
      const result = await this.client.hSet(key, fields);
      return result;
    } catch (err) {
      logger.error('Cache set hash error', err, { key });
      return null;
    }
  }

  /**
   * Get hash
   */
  async getHash(key) {
    try {
      const result = await this.client.hGetAll(key);
      return result;
    } catch (err) {
      logger.error('Cache get hash error', err, { key });
      return {};
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const total = this.hitCount + this.missCount;
    const hitRate = total > 0 ? ((this.hitCount / total) * 100).toFixed(2) : 0;

    return {
      hits: this.hitCount,
      misses: this.missCount,
      total: total,
      hitRate: `${hitRate}%`,
      operationCount: this.operationCount,
      isConnected: this.isConnected,
    };
  }

  /**
   * Close connection
   */
  async close() {
    try {
      await this.client.quit();
      this.isConnected = false;
      logger.info('Cache connection closed');
    } catch (err) {
      logger.error('Error closing cache', err);
      throw err;
    }
  }
}

/**
 * Cache Decorator for function caching
 */
function cacheable(ttl = 3600) {
  return function(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function(...args) {
      const cacheKey = `${target.constructor.name}:${propertyKey}:${JSON.stringify(args)}`;
      const cached = await cacheManager.get(cacheKey);

      if (cached) {
        logger.debug('Returning cached result', { method: propertyKey });
        return cached;
      }

      const result = await originalMethod.apply(this, args);
      await cacheManager.set(cacheKey, result, ttl);

      return result;
    };

    return descriptor;
  };
}

// Create singleton instance
const cacheManager = new CacheManager();

module.exports = {
  CacheManager,
  cacheable,
  cacheManager,
};
