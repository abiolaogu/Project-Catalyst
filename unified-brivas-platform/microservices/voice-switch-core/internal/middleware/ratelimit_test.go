package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
)

func newTestRateLimiter(rate int, burst int) *RateLimiter {
	return NewRateLimiter(RateLimiterConfig{
		RequestsPerWindow: rate,
		Window:            time.Second,
		Burst:             burst,
		CleanupInterval:   time.Minute,
	})
}

func TestRateLimiter_AllowsRequestsUnderLimit(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	limiter := newTestRateLimiter(10, 20)
	defer limiter.Stop()
	router.Use(limiter.Middleware())

	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	for i := 0; i < 5; i++ {
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/test", nil)
		req.RemoteAddr = "192.168.1.1:12345"
		router.ServeHTTP(w, req)

		assert.Equal(t, 200, w.Code)
	}
}

func TestRateLimiter_BlocksExcessiveRequests(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	limiter := newTestRateLimiter(5, 5)
	defer limiter.Stop()
	router.Use(limiter.Middleware())

	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	rateLimited := 0
	for i := 0; i < 10; i++ {
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/test", nil)
		req.RemoteAddr = "192.168.1.2:12345"
		router.ServeHTTP(w, req)

		if w.Code == 429 {
			rateLimited++
		}
	}

	assert.Greater(t, rateLimited, 0, "Some requests should be rate limited")
}

func TestRateLimiter_DifferentIPsHaveSeparateLimits(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	limiter := newTestRateLimiter(3, 3)
	defer limiter.Stop()
	router.Use(limiter.Middleware())

	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	for i := 0; i < 3; i++ {
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/test", nil)
		req.RemoteAddr = "10.0.0.1:12345"
		router.ServeHTTP(w, req)
		assert.Equal(t, 200, w.Code)
	}

	w := httptest.NewRecorder()
	req, _ := http.NewRequest("GET", "/test", nil)
	req.RemoteAddr = "10.0.0.2:12345"
	router.ServeHTTP(w, req)
	assert.Equal(t, 200, w.Code)
}

func TestRateLimiter_ReturnsCorrectHeaders(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	limiter := newTestRateLimiter(100, 100)
	defer limiter.Stop()
	router.Use(limiter.Middleware())

	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	w := httptest.NewRecorder()
	req, _ := http.NewRequest("GET", "/test", nil)
	req.RemoteAddr = "10.0.0.3:12345"
	router.ServeHTTP(w, req)

	assert.Equal(t, 200, w.Code)
	assert.NotEmpty(t, w.Header().Get("X-RateLimit-Limit"))
	assert.NotEmpty(t, w.Header().Get("X-RateLimit-Remaining"))
}

func TestRateLimiter_429Response(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	limiter := newTestRateLimiter(1, 1)
	defer limiter.Stop()
	router.Use(limiter.Middleware())

	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	w1 := httptest.NewRecorder()
	req1, _ := http.NewRequest("GET", "/test", nil)
	req1.RemoteAddr = "10.0.0.4:12345"
	router.ServeHTTP(w1, req1)
	assert.Equal(t, 200, w1.Code)

	w2 := httptest.NewRecorder()
	req2, _ := http.NewRequest("GET", "/test", nil)
	req2.RemoteAddr = "10.0.0.4:12345"
	router.ServeHTTP(w2, req2)

	assert.Equal(t, 429, w2.Code)
	assert.Contains(t, w2.Body.String(), "rate limit exceeded")
}

func TestSlidingWindowLimiter(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	limiter := NewSlidingWindowLimiter(5, time.Second)
	defer limiter.Stop()
	router.Use(limiter.Middleware())

	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	for i := 0; i < 5; i++ {
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/test", nil)
		req.RemoteAddr = "10.0.0.5:12345"
		router.ServeHTTP(w, req)
		assert.Equal(t, 200, w.Code)
	}

	w := httptest.NewRecorder()
	req, _ := http.NewRequest("GET", "/test", nil)
	req.RemoteAddr = "10.0.0.5:12345"
	router.ServeHTTP(w, req)
	assert.Equal(t, 429, w.Code)
}

func BenchmarkRateLimiter_SingleIP(b *testing.B) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	limiter := newTestRateLimiter(1000000, 1000000)
	defer limiter.Stop()
	router.Use(limiter.Middleware())

	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/test", nil)
		req.RemoteAddr = "10.0.0.100:12345"
		router.ServeHTTP(w, req)
	}
}
