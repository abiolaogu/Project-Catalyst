package cache

import (
	"context"
	"sync/atomic"
	"time"

	"github.com/redis/go-redis/v9"
)

// RedisCache implements Cache interface using Redis
type RedisCache struct {
	client *redis.Client
	prefix string
	stats  struct {
		hits    uint64
		misses  uint64
		sets    uint64
		deletes uint64
	}
}

// RedisConfig holds Redis connection configuration
type RedisConfig struct {
	URL          string
	PoolSize     int
	MinIdleConns int
	MaxRetries   int
	DialTimeout  time.Duration
	ReadTimeout  time.Duration
	WriteTimeout time.Duration
	PoolTimeout  time.Duration
	KeyPrefix    string
}

// NewRedisCache creates a new Redis cache client
func NewRedisCache(cfg RedisConfig) (*RedisCache, error) {
	opt, err := redis.ParseURL(cfg.URL)
	if err != nil {
		return nil, err
	}

	// Apply configuration
	if cfg.PoolSize > 0 {
		opt.PoolSize = cfg.PoolSize
	}
	if cfg.MinIdleConns > 0 {
		opt.MinIdleConns = cfg.MinIdleConns
	}
	if cfg.MaxRetries > 0 {
		opt.MaxRetries = cfg.MaxRetries
	}
	if cfg.DialTimeout > 0 {
		opt.DialTimeout = cfg.DialTimeout
	}
	if cfg.ReadTimeout > 0 {
		opt.ReadTimeout = cfg.ReadTimeout
	}
	if cfg.WriteTimeout > 0 {
		opt.WriteTimeout = cfg.WriteTimeout
	}
	if cfg.PoolTimeout > 0 {
		opt.PoolTimeout = cfg.PoolTimeout
	}

	client := redis.NewClient(opt)

	// Test connection
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := client.Ping(ctx).Err(); err != nil {
		return nil, err
	}

	return &RedisCache{
		client: client,
		prefix: cfg.KeyPrefix,
	}, nil
}

// Get retrieves a value from Redis
func (c *RedisCache) Get(ctx context.Context, key string) ([]byte, bool) {
	fullKey := c.prefix + key

	val, err := c.client.Get(ctx, fullKey).Bytes()
	if err != nil {
		atomic.AddUint64(&c.stats.misses, 1)
		return nil, false
	}

	atomic.AddUint64(&c.stats.hits, 1)
	return val, true
}

// Set stores a value in Redis with TTL
func (c *RedisCache) Set(ctx context.Context, key string, value []byte, ttl time.Duration) error {
	fullKey := c.prefix + key

	err := c.client.Set(ctx, fullKey, value, ttl).Err()
	if err == nil {
		atomic.AddUint64(&c.stats.sets, 1)
	}
	return err
}

// Delete removes a key from Redis
func (c *RedisCache) Delete(ctx context.Context, key string) error {
	fullKey := c.prefix + key

	err := c.client.Del(ctx, fullKey).Err()
	if err == nil {
		atomic.AddUint64(&c.stats.deletes, 1)
	}
	return err
}

// Clear removes all keys with the configured prefix
func (c *RedisCache) Clear(ctx context.Context) error {
	pattern := c.prefix + "*"

	iter := c.client.Scan(ctx, 0, pattern, 100).Iterator()
	for iter.Next(ctx) {
		if err := c.client.Del(ctx, iter.Val()).Err(); err != nil {
			return err
		}
	}
	return iter.Err()
}

// Stats returns cache statistics
func (c *RedisCache) Stats() CacheStats {
	hits := atomic.LoadUint64(&c.stats.hits)
	misses := atomic.LoadUint64(&c.stats.misses)
	total := float64(hits + misses)

	var hitRatio float64
	if total > 0 {
		hitRatio = float64(hits) / total
	}

	return CacheStats{
		Hits:     hits,
		Misses:   misses,
		Sets:     atomic.LoadUint64(&c.stats.sets),
		Deletes:  atomic.LoadUint64(&c.stats.deletes),
		HitRatio: hitRatio,
	}
}

// Close closes the Redis connection
func (c *RedisCache) Close() error {
	return c.client.Close()
}

// Client returns the underlying Redis client for advanced operations
func (c *RedisCache) Client() *redis.Client {
	return c.client
}

// Pipeline returns a Redis pipeline for batch operations
func (c *RedisCache) Pipeline() redis.Pipeliner {
	return c.client.Pipeline()
}

// MGet retrieves multiple values at once
func (c *RedisCache) MGet(ctx context.Context, keys ...string) ([]interface{}, error) {
	fullKeys := make([]string, len(keys))
	for i, key := range keys {
		fullKeys[i] = c.prefix + key
	}
	return c.client.MGet(ctx, fullKeys...).Result()
}

// MSet stores multiple values at once
func (c *RedisCache) MSet(ctx context.Context, pairs map[string]interface{}) error {
	if len(pairs) == 0 {
		return nil
	}

	fullPairs := make([]interface{}, 0, len(pairs)*2)
	for key, val := range pairs {
		fullPairs = append(fullPairs, c.prefix+key, val)
	}

	return c.client.MSet(ctx, fullPairs...).Err()
}

// SetNX sets a value only if it doesn't exist (for distributed locking)
func (c *RedisCache) SetNX(ctx context.Context, key string, value []byte, ttl time.Duration) (bool, error) {
	fullKey := c.prefix + key
	return c.client.SetNX(ctx, fullKey, value, ttl).Result()
}

// Incr increments a counter
func (c *RedisCache) Incr(ctx context.Context, key string) (int64, error) {
	fullKey := c.prefix + key
	return c.client.Incr(ctx, fullKey).Result()
}

// IncrBy increments a counter by a specified amount
func (c *RedisCache) IncrBy(ctx context.Context, key string, value int64) (int64, error) {
	fullKey := c.prefix + key
	return c.client.IncrBy(ctx, fullKey, value).Result()
}

// Expire sets TTL on an existing key
func (c *RedisCache) Expire(ctx context.Context, key string, ttl time.Duration) error {
	fullKey := c.prefix + key
	return c.client.Expire(ctx, fullKey, ttl).Err()
}

// NullCache is a no-op cache implementation for when caching is disabled
type NullCache struct{}

func (NullCache) Get(ctx context.Context, key string) ([]byte, bool) { return nil, false }
func (NullCache) Set(ctx context.Context, key string, value []byte, ttl time.Duration) error {
	return nil
}
func (NullCache) Delete(ctx context.Context, key string) error { return nil }
func (NullCache) Clear(ctx context.Context) error              { return nil }
func (NullCache) Stats() CacheStats                            { return CacheStats{} }
