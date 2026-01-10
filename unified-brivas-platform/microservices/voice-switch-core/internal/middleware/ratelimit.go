package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

// RateLimiter implements token bucket rate limiting
type RateLimiter struct {
	mu         sync.RWMutex
	buckets    map[string]*bucket
	rate       float64
	burst      int
	window     time.Duration
	cleanupInt time.Duration
	stopCh     chan struct{}
}

type bucket struct {
	tokens    float64
	lastCheck time.Time
	mu        sync.Mutex
}

// RateLimiterConfig holds rate limiter configuration
type RateLimiterConfig struct {
	RequestsPerWindow int
	Window            time.Duration
	Burst             int
	CleanupInterval   time.Duration
}

// NewRateLimiter creates a new rate limiter
func NewRateLimiter(cfg RateLimiterConfig) *RateLimiter {
	rl := &RateLimiter{
		buckets:    make(map[string]*bucket),
		rate:       float64(cfg.RequestsPerWindow) / cfg.Window.Seconds(),
		burst:      cfg.Burst,
		window:     cfg.Window,
		cleanupInt: cfg.CleanupInterval,
		stopCh:     make(chan struct{}),
	}

	// Start cleanup goroutine
	go rl.cleanup()

	return rl
}

func (rl *RateLimiter) cleanup() {
	ticker := time.NewTicker(rl.cleanupInt)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			rl.mu.Lock()
			cutoff := time.Now().Add(-rl.window * 2)
			for key, b := range rl.buckets {
				b.mu.Lock()
				if b.lastCheck.Before(cutoff) {
					delete(rl.buckets, key)
				}
				b.mu.Unlock()
			}
			rl.mu.Unlock()
		case <-rl.stopCh:
			return
		}
	}
}

// Allow checks if a request should be allowed
func (rl *RateLimiter) Allow(key string) bool {
	rl.mu.RLock()
	b, exists := rl.buckets[key]
	rl.mu.RUnlock()

	if !exists {
		rl.mu.Lock()
		// Double-check after acquiring write lock
		if b, exists = rl.buckets[key]; !exists {
			b = &bucket{
				tokens:    float64(rl.burst),
				lastCheck: time.Now(),
			}
			rl.buckets[key] = b
		}
		rl.mu.Unlock()
	}

	b.mu.Lock()
	defer b.mu.Unlock()

	now := time.Now()
	elapsed := now.Sub(b.lastCheck).Seconds()
	b.lastCheck = now

	// Refill tokens
	rl.mu.RLock()
	currentRate := rl.rate
	rl.mu.RUnlock()

	b.tokens += elapsed * currentRate
	if b.tokens > float64(rl.burst) {
		b.tokens = float64(rl.burst)
	}

	if b.tokens < 1 {
		return false
	}

	b.tokens--
	return true
}

// GetRemaining returns remaining tokens for a key
func (rl *RateLimiter) GetRemaining(key string) int {
	rl.mu.RLock()
	b, exists := rl.buckets[key]
	rl.mu.RUnlock()

	if !exists {
		return rl.burst
	}

	b.mu.Lock()
	defer b.mu.Unlock()

	return int(b.tokens)
}

// Stop stops the rate limiter cleanup goroutine
func (rl *RateLimiter) Stop() {
	close(rl.stopCh)
}

// Middleware returns a Gin middleware for rate limiting
func (rl *RateLimiter) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Use client IP as the rate limit key
		key := c.ClientIP()

		if !rl.Allow(key) {
			c.Header("X-RateLimit-Limit", string(rune(rl.burst)))
			c.Header("X-RateLimit-Remaining", "0")
			c.Header("Retry-After", "1")
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error":   "rate limit exceeded",
				"message": "too many requests, please try again later",
			})
			return
		}

		remaining := rl.GetRemaining(key)
		c.Header("X-RateLimit-Limit", string(rune(rl.burst)))
		c.Header("X-RateLimit-Remaining", string(rune(remaining)))

		c.Next()
	}
}

// SlidingWindowLimiter implements sliding window rate limiting for more precise control
type SlidingWindowLimiter struct {
	mu      sync.RWMutex
	windows map[string]*slidingWindow
	limit   int
	window  time.Duration
	stopCh  chan struct{}
}

type slidingWindow struct {
	counts     []int
	timestamps []time.Time
	mu         sync.Mutex
}

// NewSlidingWindowLimiter creates a new sliding window rate limiter
func NewSlidingWindowLimiter(limit int, window time.Duration) *SlidingWindowLimiter {
	swl := &SlidingWindowLimiter{
		windows: make(map[string]*slidingWindow),
		limit:   limit,
		window:  window,
		stopCh:  make(chan struct{}),
	}

	go swl.cleanup()

	return swl
}

func (swl *SlidingWindowLimiter) cleanup() {
	ticker := time.NewTicker(swl.window)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			swl.mu.Lock()
			cutoff := time.Now().Add(-swl.window * 2)
			for key, w := range swl.windows {
				w.mu.Lock()
				if len(w.timestamps) > 0 && w.timestamps[len(w.timestamps)-1].Before(cutoff) {
					delete(swl.windows, key)
				}
				w.mu.Unlock()
			}
			swl.mu.Unlock()
		case <-swl.stopCh:
			return
		}
	}
}

// Allow checks if a request should be allowed
func (swl *SlidingWindowLimiter) Allow(key string) bool {
	swl.mu.RLock()
	w, exists := swl.windows[key]
	swl.mu.RUnlock()

	if !exists {
		swl.mu.Lock()
		if w, exists = swl.windows[key]; !exists {
			w = &slidingWindow{
				counts:     make([]int, 0),
				timestamps: make([]time.Time, 0),
			}
			swl.windows[key] = w
		}
		swl.mu.Unlock()
	}

	w.mu.Lock()
	defer w.mu.Unlock()

	now := time.Now()
	windowStart := now.Add(-swl.window)

	// Remove expired entries
	validIdx := 0
	for i, ts := range w.timestamps {
		if ts.After(windowStart) {
			validIdx = i
			break
		}
	}
	if validIdx > 0 {
		w.timestamps = w.timestamps[validIdx:]
		w.counts = w.counts[validIdx:]
	}

	// Count requests in window
	total := 0
	for _, count := range w.counts {
		total += count
	}

	if total >= swl.limit {
		return false
	}

	// Record this request
	w.timestamps = append(w.timestamps, now)
	w.counts = append(w.counts, 1)

	return true
}

// Stop stops the rate limiter
func (swl *SlidingWindowLimiter) Stop() {
	close(swl.stopCh)
}

// Middleware returns a Gin middleware
func (swl *SlidingWindowLimiter) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		key := c.ClientIP()

		if !swl.Allow(key) {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error":   "rate limit exceeded",
				"message": "too many requests, please try again later",
			})
			return
		}

		c.Next()
	}
}

// AdaptiveRateLimiter adjusts rate limits based on system load
type AdaptiveRateLimiter struct {
	base       *RateLimiter
	loadFactor func() float64
	minRate    float64
	maxRate    float64
}

// NewAdaptiveRateLimiter creates an adaptive rate limiter
func NewAdaptiveRateLimiter(cfg RateLimiterConfig, loadFactor func() float64) *AdaptiveRateLimiter {
	return &AdaptiveRateLimiter{
		base:       NewRateLimiter(cfg),
		loadFactor: loadFactor,
		minRate:    float64(cfg.RequestsPerWindow) * 0.2,
		maxRate:    float64(cfg.RequestsPerWindow),
	}
}

// Allow checks if a request should be allowed based on current load
func (arl *AdaptiveRateLimiter) Allow(key string) bool {
	// Adjust rate based on load
	load := arl.loadFactor()

	arl.base.mu.Lock()
	if load > 0.8 {
		// High load - be more restrictive
		arl.base.rate = arl.minRate
	} else if load < 0.3 {
		// Low load - be more permissive
		arl.base.rate = arl.maxRate
	} else {
		// Medium load - linear interpolation
		arl.base.rate = arl.maxRate - (load-0.3)*((arl.maxRate-arl.minRate)/0.5)
	}
	arl.base.mu.Unlock()

	return arl.base.Allow(key)
}

// Middleware returns a Gin middleware
func (arl *AdaptiveRateLimiter) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		key := c.ClientIP()

		if !arl.Allow(key) {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error":   "rate limit exceeded",
				"message": "too many requests, please try again later",
			})
			return
		}

		c.Next()
	}
}

// Stop stops the rate limiter
func (arl *AdaptiveRateLimiter) Stop() {
	arl.base.Stop()
}
