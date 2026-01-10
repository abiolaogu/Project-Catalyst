package middleware

import (
	"context"
	"errors"
	"net/http"
	"sync"
	"sync/atomic"
	"time"

	"github.com/gin-gonic/gin"
)

// CircuitState represents the state of a circuit breaker
type CircuitState int32

const (
	StateClosed CircuitState = iota
	StateOpen
	StateHalfOpen
)

func (s CircuitState) String() string {
	switch s {
	case StateClosed:
		return "closed"
	case StateOpen:
		return "open"
	case StateHalfOpen:
		return "half-open"
	default:
		return "unknown"
	}
}

// CircuitBreaker implements the circuit breaker pattern
type CircuitBreaker struct {
	name            string
	state           int32
	failureCount    int32
	successCount    int32
	threshold       int
	timeout         time.Duration
	halfOpenMax     int
	lastFailureTime time.Time
	mu              sync.RWMutex
	onStateChange   func(name string, from, to CircuitState)
}

// CircuitBreakerConfig holds circuit breaker configuration
type CircuitBreakerConfig struct {
	Name          string
	Threshold     int
	Timeout       time.Duration
	HalfOpenMax   int
	OnStateChange func(name string, from, to CircuitState)
}

// NewCircuitBreaker creates a new circuit breaker
func NewCircuitBreaker(cfg CircuitBreakerConfig) *CircuitBreaker {
	return &CircuitBreaker{
		name:          cfg.Name,
		state:         int32(StateClosed),
		threshold:     cfg.Threshold,
		timeout:       cfg.Timeout,
		halfOpenMax:   cfg.HalfOpenMax,
		onStateChange: cfg.OnStateChange,
	}
}

// State returns the current state of the circuit breaker
func (cb *CircuitBreaker) State() CircuitState {
	return CircuitState(atomic.LoadInt32(&cb.state))
}

// Allow checks if a request should be allowed through
func (cb *CircuitBreaker) Allow() bool {
	state := cb.State()

	switch state {
	case StateClosed:
		return true
	case StateOpen:
		cb.mu.RLock()
		lastFailure := cb.lastFailureTime
		cb.mu.RUnlock()

		// Check if timeout has elapsed
		if time.Since(lastFailure) >= cb.timeout {
			cb.transitionTo(StateHalfOpen)
			return true
		}
		return false
	case StateHalfOpen:
		// Allow limited requests in half-open state
		successCount := atomic.LoadInt32(&cb.successCount)
		return int(successCount) < cb.halfOpenMax
	default:
		return false
	}
}

// RecordSuccess records a successful operation
func (cb *CircuitBreaker) RecordSuccess() {
	state := cb.State()

	switch state {
	case StateClosed:
		// Reset failure count on success
		atomic.StoreInt32(&cb.failureCount, 0)
	case StateHalfOpen:
		newCount := atomic.AddInt32(&cb.successCount, 1)
		if int(newCount) >= cb.halfOpenMax {
			// Enough successes, close the circuit
			cb.transitionTo(StateClosed)
		}
	}
}

// RecordFailure records a failed operation
func (cb *CircuitBreaker) RecordFailure() {
	state := cb.State()

	cb.mu.Lock()
	cb.lastFailureTime = time.Now()
	cb.mu.Unlock()

	switch state {
	case StateClosed:
		newCount := atomic.AddInt32(&cb.failureCount, 1)
		if int(newCount) >= cb.threshold {
			cb.transitionTo(StateOpen)
		}
	case StateHalfOpen:
		// Any failure in half-open state reopens the circuit
		cb.transitionTo(StateOpen)
	}
}

func (cb *CircuitBreaker) transitionTo(newState CircuitState) {
	oldState := CircuitState(atomic.SwapInt32(&cb.state, int32(newState)))
	if oldState == newState {
		return
	}

	// Reset counters on state transition
	atomic.StoreInt32(&cb.failureCount, 0)
	atomic.StoreInt32(&cb.successCount, 0)

	if cb.onStateChange != nil {
		cb.onStateChange(cb.name, oldState, newState)
	}
}

// Reset resets the circuit breaker to closed state
func (cb *CircuitBreaker) Reset() {
	cb.transitionTo(StateClosed)
}

// Stats returns circuit breaker statistics
func (cb *CircuitBreaker) Stats() CircuitBreakerStats {
	return CircuitBreakerStats{
		Name:         cb.name,
		State:        cb.State(),
		FailureCount: int(atomic.LoadInt32(&cb.failureCount)),
		SuccessCount: int(atomic.LoadInt32(&cb.successCount)),
		Threshold:    cb.threshold,
	}
}

// CircuitBreakerStats holds circuit breaker statistics
type CircuitBreakerStats struct {
	Name         string
	State        CircuitState
	FailureCount int
	SuccessCount int
	Threshold    int
}

// Execute runs a function with circuit breaker protection
func (cb *CircuitBreaker) Execute(fn func() error) error {
	if !cb.Allow() {
		return ErrCircuitOpen
	}

	err := fn()
	if err != nil {
		cb.RecordFailure()
		return err
	}

	cb.RecordSuccess()
	return nil
}

// ExecuteContext runs a function with context and circuit breaker protection
func (cb *CircuitBreaker) ExecuteContext(ctx context.Context, fn func(ctx context.Context) error) error {
	if !cb.Allow() {
		return ErrCircuitOpen
	}

	err := fn(ctx)
	if err != nil {
		cb.RecordFailure()
		return err
	}

	cb.RecordSuccess()
	return nil
}

// ErrCircuitOpen is returned when the circuit is open
var ErrCircuitOpen = errors.New("circuit breaker is open")

// Middleware returns a Gin middleware for circuit breaking
func (cb *CircuitBreaker) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !cb.Allow() {
			c.AbortWithStatusJSON(http.StatusServiceUnavailable, gin.H{
				"error":   "service unavailable",
				"message": "circuit breaker is open, please try again later",
			})
			return
		}

		c.Next()

		// Check response status
		status := c.Writer.Status()
		if status >= 500 {
			cb.RecordFailure()
		} else {
			cb.RecordSuccess()
		}
	}
}

// CircuitBreakerGroup manages multiple circuit breakers
type CircuitBreakerGroup struct {
	breakers map[string]*CircuitBreaker
	mu       sync.RWMutex
	config   CircuitBreakerConfig
}

// NewCircuitBreakerGroup creates a new circuit breaker group
func NewCircuitBreakerGroup(defaultConfig CircuitBreakerConfig) *CircuitBreakerGroup {
	return &CircuitBreakerGroup{
		breakers: make(map[string]*CircuitBreaker),
		config:   defaultConfig,
	}
}

// Get returns or creates a circuit breaker for the given name
func (cbg *CircuitBreakerGroup) Get(name string) *CircuitBreaker {
	cbg.mu.RLock()
	cb, exists := cbg.breakers[name]
	cbg.mu.RUnlock()

	if exists {
		return cb
	}

	cbg.mu.Lock()
	defer cbg.mu.Unlock()

	// Double-check after acquiring write lock
	if cb, exists = cbg.breakers[name]; exists {
		return cb
	}

	cfg := cbg.config
	cfg.Name = name
	cb = NewCircuitBreaker(cfg)
	cbg.breakers[name] = cb

	return cb
}

// Stats returns statistics for all circuit breakers
func (cbg *CircuitBreakerGroup) Stats() map[string]CircuitBreakerStats {
	cbg.mu.RLock()
	defer cbg.mu.RUnlock()

	stats := make(map[string]CircuitBreakerStats, len(cbg.breakers))
	for name, cb := range cbg.breakers {
		stats[name] = cb.Stats()
	}
	return stats
}

// ResetAll resets all circuit breakers
func (cbg *CircuitBreakerGroup) ResetAll() {
	cbg.mu.RLock()
	defer cbg.mu.RUnlock()

	for _, cb := range cbg.breakers {
		cb.Reset()
	}
}

// PerEndpointMiddleware creates a middleware that uses a separate circuit breaker per endpoint
func (cbg *CircuitBreakerGroup) PerEndpointMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Use route path as circuit breaker key
		key := c.FullPath()
		if key == "" {
			key = c.Request.URL.Path
		}

		cb := cbg.Get(key)

		if !cb.Allow() {
			c.AbortWithStatusJSON(http.StatusServiceUnavailable, gin.H{
				"error":   "service unavailable",
				"message": "circuit breaker is open for this endpoint",
			})
			return
		}

		c.Next()

		status := c.Writer.Status()
		if status >= 500 {
			cb.RecordFailure()
		} else {
			cb.RecordSuccess()
		}
	}
}

// Bulkhead implements the bulkhead pattern for limiting concurrent requests
type Bulkhead struct {
	name     string
	sem      chan struct{}
	timeout  time.Duration
	rejected int64
	accepted int64
}

// BulkheadConfig holds bulkhead configuration
type BulkheadConfig struct {
	Name          string
	MaxConcurrent int
	Timeout       time.Duration
}

// NewBulkhead creates a new bulkhead
func NewBulkhead(cfg BulkheadConfig) *Bulkhead {
	return &Bulkhead{
		name:    cfg.Name,
		sem:     make(chan struct{}, cfg.MaxConcurrent),
		timeout: cfg.Timeout,
	}
}

// Acquire attempts to acquire a slot in the bulkhead
func (b *Bulkhead) Acquire(ctx context.Context) bool {
	select {
	case b.sem <- struct{}{}:
		atomic.AddInt64(&b.accepted, 1)
		return true
	case <-time.After(b.timeout):
		atomic.AddInt64(&b.rejected, 1)
		return false
	case <-ctx.Done():
		atomic.AddInt64(&b.rejected, 1)
		return false
	}
}

// Release releases a slot in the bulkhead
func (b *Bulkhead) Release() {
	<-b.sem
}

// Stats returns bulkhead statistics
func (b *Bulkhead) Stats() BulkheadStats {
	return BulkheadStats{
		Name:      b.name,
		Capacity:  cap(b.sem),
		InUse:     len(b.sem),
		Available: cap(b.sem) - len(b.sem),
		Accepted:  atomic.LoadInt64(&b.accepted),
		Rejected:  atomic.LoadInt64(&b.rejected),
	}
}

// BulkheadStats holds bulkhead statistics
type BulkheadStats struct {
	Name      string
	Capacity  int
	InUse     int
	Available int
	Accepted  int64
	Rejected  int64
}

// Middleware returns a Gin middleware for bulkhead
func (b *Bulkhead) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !b.Acquire(c.Request.Context()) {
			c.AbortWithStatusJSON(http.StatusServiceUnavailable, gin.H{
				"error":   "service overloaded",
				"message": "too many concurrent requests, please try again later",
			})
			return
		}
		defer b.Release()

		c.Next()
	}
}
