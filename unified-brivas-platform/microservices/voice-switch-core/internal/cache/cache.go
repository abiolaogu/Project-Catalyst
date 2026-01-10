package cache

import (
	"context"
	"encoding/json"
	"sync"
	"time"
)

// Cache provides a unified interface for caching
type Cache interface {
	Get(ctx context.Context, key string) ([]byte, bool)
	Set(ctx context.Context, key string, value []byte, ttl time.Duration) error
	Delete(ctx context.Context, key string) error
	Clear(ctx context.Context) error
	Stats() CacheStats
}

// CacheStats provides cache performance metrics
type CacheStats struct {
	Hits       uint64
	Misses     uint64
	Sets       uint64
	Deletes    uint64
	Evictions  uint64
	Size       int
	HitRatio   float64
	MemoryUsed int64
}

// CacheEntry represents a cached item
type CacheEntry struct {
	Value      []byte
	Expiration time.Time
	Size       int
}

// LRUCache is a high-performance in-memory LRU cache with TTL support
type LRUCache struct {
	mu         sync.RWMutex
	capacity   int
	items      map[string]*cacheNode
	head       *cacheNode
	tail       *cacheNode
	stats      CacheStats
	cleanupInt time.Duration
	stopCh     chan struct{}
}

type cacheNode struct {
	key        string
	value      []byte
	expiration time.Time
	prev       *cacheNode
	next       *cacheNode
}

// NewLRUCache creates a new LRU cache with the specified capacity
func NewLRUCache(capacity int, cleanupInterval time.Duration) *LRUCache {
	c := &LRUCache{
		capacity:   capacity,
		items:      make(map[string]*cacheNode, capacity),
		cleanupInt: cleanupInterval,
		stopCh:     make(chan struct{}),
	}

	// Initialize sentinel nodes for doubly linked list
	c.head = &cacheNode{}
	c.tail = &cacheNode{}
	c.head.next = c.tail
	c.tail.prev = c.head

	// Start cleanup goroutine
	go c.cleanupLoop()

	return c
}

func (c *LRUCache) cleanupLoop() {
	ticker := time.NewTicker(c.cleanupInt)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			c.removeExpired()
		case <-c.stopCh:
			return
		}
	}
}

func (c *LRUCache) removeExpired() {
	c.mu.Lock()
	defer c.mu.Unlock()

	now := time.Now()
	for key, node := range c.items {
		if !node.expiration.IsZero() && node.expiration.Before(now) {
			c.removeNode(node)
			delete(c.items, key)
			c.stats.Evictions++
		}
	}
}

// Get retrieves a value from the cache
func (c *LRUCache) Get(ctx context.Context, key string) ([]byte, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()

	node, ok := c.items[key]
	if !ok {
		c.stats.Misses++
		return nil, false
	}

	// Check expiration
	if !node.expiration.IsZero() && node.expiration.Before(time.Now()) {
		c.removeNode(node)
		delete(c.items, key)
		c.stats.Misses++
		c.stats.Evictions++
		return nil, false
	}

	// Move to front (most recently used)
	c.moveToFront(node)
	c.stats.Hits++

	return node.value, true
}

// Set adds or updates a value in the cache
func (c *LRUCache) Set(ctx context.Context, key string, value []byte, ttl time.Duration) error {
	c.mu.Lock()
	defer c.mu.Unlock()

	var expiration time.Time
	if ttl > 0 {
		expiration = time.Now().Add(ttl)
	}

	// Check if key already exists
	if node, ok := c.items[key]; ok {
		node.value = value
		node.expiration = expiration
		c.moveToFront(node)
		c.stats.Sets++
		return nil
	}

	// Create new node
	node := &cacheNode{
		key:        key,
		value:      value,
		expiration: expiration,
	}

	// Evict if at capacity
	if len(c.items) >= c.capacity {
		c.evictOldest()
	}

	// Add to cache
	c.items[key] = node
	c.addToFront(node)
	c.stats.Sets++
	c.stats.Size = len(c.items)

	return nil
}

// Delete removes a value from the cache
func (c *LRUCache) Delete(ctx context.Context, key string) error {
	c.mu.Lock()
	defer c.mu.Unlock()

	if node, ok := c.items[key]; ok {
		c.removeNode(node)
		delete(c.items, key)
		c.stats.Deletes++
		c.stats.Size = len(c.items)
	}

	return nil
}

// Clear removes all items from the cache
func (c *LRUCache) Clear(ctx context.Context) error {
	c.mu.Lock()
	defer c.mu.Unlock()

	c.items = make(map[string]*cacheNode, c.capacity)
	c.head.next = c.tail
	c.tail.prev = c.head
	c.stats.Size = 0

	return nil
}

// Stats returns cache statistics
func (c *LRUCache) Stats() CacheStats {
	c.mu.RLock()
	defer c.mu.RUnlock()

	stats := c.stats
	stats.Size = len(c.items)

	total := float64(stats.Hits + stats.Misses)
	if total > 0 {
		stats.HitRatio = float64(stats.Hits) / total
	}

	return stats
}

// Stop stops the cleanup goroutine
func (c *LRUCache) Stop() {
	close(c.stopCh)
}

func (c *LRUCache) addToFront(node *cacheNode) {
	node.prev = c.head
	node.next = c.head.next
	c.head.next.prev = node
	c.head.next = node
}

func (c *LRUCache) removeNode(node *cacheNode) {
	node.prev.next = node.next
	node.next.prev = node.prev
}

func (c *LRUCache) moveToFront(node *cacheNode) {
	c.removeNode(node)
	c.addToFront(node)
}

func (c *LRUCache) evictOldest() {
	oldest := c.tail.prev
	if oldest != c.head {
		c.removeNode(oldest)
		delete(c.items, oldest.key)
		c.stats.Evictions++
	}
}

// MultiLevelCache combines L1 (in-memory) and L2 (external) caches
type MultiLevelCache struct {
	l1      *LRUCache
	l2      Cache
	l1TTL   time.Duration
	enabled bool
}

// NewMultiLevelCache creates a new multi-level cache
func NewMultiLevelCache(l1Capacity int, l1CleanupInterval, l1TTL time.Duration, l2 Cache) *MultiLevelCache {
	return &MultiLevelCache{
		l1:      NewLRUCache(l1Capacity, l1CleanupInterval),
		l2:      l2,
		l1TTL:   l1TTL,
		enabled: true,
	}
}

// Get retrieves from L1 first, then L2
func (c *MultiLevelCache) Get(ctx context.Context, key string) ([]byte, bool) {
	if !c.enabled {
		return nil, false
	}

	// Check L1
	if value, ok := c.l1.Get(ctx, key); ok {
		return value, true
	}

	// Check L2
	if c.l2 != nil {
		if value, ok := c.l2.Get(ctx, key); ok {
			// Populate L1
			c.l1.Set(ctx, key, value, c.l1TTL)
			return value, true
		}
	}

	return nil, false
}

// Set writes to both L1 and L2
func (c *MultiLevelCache) Set(ctx context.Context, key string, value []byte, ttl time.Duration) error {
	if !c.enabled {
		return nil
	}

	// Set in L1 with potentially shorter TTL
	l1TTL := c.l1TTL
	if ttl > 0 && ttl < l1TTL {
		l1TTL = ttl
	}
	c.l1.Set(ctx, key, value, l1TTL)

	// Set in L2
	if c.l2 != nil {
		return c.l2.Set(ctx, key, value, ttl)
	}

	return nil
}

// Delete removes from both caches
func (c *MultiLevelCache) Delete(ctx context.Context, key string) error {
	c.l1.Delete(ctx, key)
	if c.l2 != nil {
		return c.l2.Delete(ctx, key)
	}
	return nil
}

// Clear clears both caches
func (c *MultiLevelCache) Clear(ctx context.Context) error {
	c.l1.Clear(ctx)
	if c.l2 != nil {
		return c.l2.Clear(ctx)
	}
	return nil
}

// Stats returns combined statistics
func (c *MultiLevelCache) Stats() CacheStats {
	return c.l1.Stats()
}

// SetEnabled enables or disables the cache
func (c *MultiLevelCache) SetEnabled(enabled bool) {
	c.enabled = enabled
}

// Stop stops the cache cleanup routines
func (c *MultiLevelCache) Stop() {
	c.l1.Stop()
}

// CacheKey generates a cache key for various entities
type CacheKey struct{}

func (CacheKey) Carrier(id string) string {
	return "carrier:" + id
}

func (CacheKey) CarrierList(page, limit int) string {
	return "carriers:list:" + string(rune(page)) + ":" + string(rune(limit))
}

func (CacheKey) CarrierStats(id, start, end string) string {
	return "carrier:stats:" + id + ":" + start + ":" + end
}

func (CacheKey) CarrierSummary() string {
	return "carriers:summary"
}

func (CacheKey) Route(id string) string {
	return "route:" + id
}

func (CacheKey) RouteList(carrierID string) string {
	return "routes:list:" + carrierID
}

// MarshalCache serializes a value for caching
func MarshalCache(v interface{}) ([]byte, error) {
	return json.Marshal(v)
}

// UnmarshalCache deserializes a cached value
func UnmarshalCache(data []byte, v interface{}) error {
	return json.Unmarshal(data, v)
}
