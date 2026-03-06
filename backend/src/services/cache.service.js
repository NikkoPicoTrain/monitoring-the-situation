/**
 * Cache Service — Redis with in-memory fallback
 * When Redis is unavailable, uses a simple in-memory Map with TTL.
 * This prevents repeated expensive API calls in dev environments.
 */

import Redis from 'ioredis';
import config from '../config/index.js';

class CacheService {
  constructor() {
    this.client = null;
    this.subscriber = null;
    this.publisher = null;
    this.isConnected = false;

    // In-memory fallback when Redis is unavailable
    this.memCache = new Map();
    this.memTimers = new Map();
  }

  async connect() {
    try {
      this.client = new Redis(config.redis.url, {
        retryStrategy: (times) => Math.min(times * 50, 2000),
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });

      this.subscriber = new Redis(config.redis.url, {
        retryStrategy: (times) => Math.min(times * 50, 2000),
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });
      this.publisher = new Redis(config.redis.url, {
        retryStrategy: (times) => Math.min(times * 50, 2000),
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });

      // Suppress unhandled error event listeners
      this.client.on('error', () => {});
      this.subscriber.on('error', () => {});
      this.publisher.on('error', () => {});

      this.client.on('connect', () => {
        console.log('[Cache] Connected to Redis');
        this.isConnected = true;
      });

      try {
        await this.client.ping();
        this.isConnected = true;
        return true;
      } catch {
        console.log('[Cache] Redis unavailable — using in-memory cache fallback');
        this.isConnected = false;
        return false;
      }
    } catch (error) {
      console.log('[Cache] Redis unavailable — using in-memory cache fallback');
      return false;
    }
  }

  async get(key) {
    // Try Redis first
    if (this.isConnected) {
      try {
        const value = await this.client.get(key);
        return value ? JSON.parse(value) : null;
      } catch (error) {
        // Fall through to memory cache
      }
    }

    // In-memory fallback
    const entry = this.memCache.get(key);
    if (entry) return entry;
    return null;
  }

  async set(key, value, ttlSeconds = 60) {
    // Try Redis first
    if (this.isConnected) {
      try {
        await this.client.setex(key, ttlSeconds, JSON.stringify(value));
        return true;
      } catch (error) {
        // Fall through to memory cache
      }
    }

    // In-memory fallback with TTL
    this.memCache.set(key, value);

    // Clear any existing timer for this key
    if (this.memTimers.has(key)) {
      clearTimeout(this.memTimers.get(key));
    }

    // Set expiration
    const timer = setTimeout(() => {
      this.memCache.delete(key);
      this.memTimers.delete(key);
    }, ttlSeconds * 1000);

    // Don't block Node.js exit
    if (timer.unref) timer.unref();
    this.memTimers.set(key, timer);

    return true;
  }

  async publish(channel, message) {
    if (!this.isConnected) return false;
    try {
      await this.publisher.publish(channel, JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('[Cache] Publish error:', error.message);
      return false;
    }
  }

  async subscribe(channel, callback) {
    if (!this.isConnected) return false;
    try {
      await this.subscriber.subscribe(channel);
      this.subscriber.on('message', (ch, message) => {
        if (ch === channel) {
          callback(JSON.parse(message));
        }
      });
      return true;
    } catch (error) {
      console.error('[Cache] Subscribe error:', error.message);
      return false;
    }
  }

  async health() {
    try {
      if (this.isConnected) {
        await this.client.ping();
        return { status: 'healthy', connected: true, backend: 'redis' };
      }
      return { status: 'healthy', connected: false, backend: 'memory', entries: this.memCache.size };
    } catch (error) {
      return { status: 'unhealthy', connected: false, error: error.message, backend: 'memory', entries: this.memCache.size };
    }
  }

  async disconnect() {
    if (this.client) await this.client.quit();
    if (this.subscriber) await this.subscriber.quit();
    if (this.publisher) await this.publisher.quit();
    // Clear memory cache timers
    for (const timer of this.memTimers.values()) {
      clearTimeout(timer);
    }
    this.memCache.clear();
    this.memTimers.clear();
  }
}

export const cacheService = new CacheService();
export default cacheService;
