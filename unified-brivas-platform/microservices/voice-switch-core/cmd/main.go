package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"go.uber.org/zap"

	"github.com/example/voice-switch-im/backend/internal/cache"
	"github.com/example/voice-switch-im/backend/internal/config"
	httpserver "github.com/example/voice-switch-im/backend/internal/http"
	"github.com/example/voice-switch-im/backend/internal/kdb"
	"github.com/example/voice-switch-im/backend/internal/middleware"
	"github.com/example/voice-switch-im/backend/internal/repository"
	"github.com/example/voice-switch-im/backend/internal/service"
	"github.com/example/voice-switch-im/backend/internal/worker"
)

func main() {
	// Initialize structured logger
	logger, err := zap.NewProduction()
	if err != nil {
		log.Fatalf("unable to create logger: %v", err)
	}
	defer logger.Sync()

	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		logger.Fatal("failed to load configuration", zap.Error(err))
	}

	ctx := context.Background()

	// Initialize database connection pool with optimized settings
	dbpool, err := initDatabasePool(ctx, cfg)
	if err != nil {
		logger.Fatal("unable to connect to database", zap.Error(err))
	}
	defer dbpool.Close()

	// Initialize caching layer
	var appCache *cache.MultiLevelCache
	if cfg.CacheEnabled {
		appCache = initCache(ctx, cfg, logger)
		if appCache != nil {
			defer appCache.Stop()
		}
	}

	// Initialize worker pool
	workerPool := worker.NewPool(worker.PoolConfig{
		NumWorkers: cfg.WorkerPoolSize,
		QueueSize:  cfg.WorkerQueueSize,
	})
	workerPool.Start()
	defer workerPool.Stop()

	// Initialize rate limiter
	var rateLimiter *middleware.RateLimiter
	if cfg.RateLimitEnabled {
		rateLimiter = middleware.NewRateLimiter(middleware.RateLimiterConfig{
			RequestsPerWindow: cfg.RateLimitRequests,
			Window:            cfg.RateLimitWindow,
			Burst:             cfg.RateLimitBurst,
			CleanupInterval:   time.Minute,
		})
		defer rateLimiter.Stop()
	}

	// Initialize circuit breaker group
	var circuitBreakers *middleware.CircuitBreakerGroup
	if cfg.CircuitBreakerEnabled {
		circuitBreakers = middleware.NewCircuitBreakerGroup(middleware.CircuitBreakerConfig{
			Threshold:   cfg.CircuitBreakerThreshold,
			Timeout:     cfg.CircuitBreakerTimeout,
			HalfOpenMax: cfg.CircuitBreakerHalfOpenMax,
			OnStateChange: func(name string, from, to middleware.CircuitState) {
				logger.Info("circuit breaker state change",
					zap.String("name", name),
					zap.String("from", from.String()),
					zap.String("to", to.String()),
				)
			},
		})
	}

	// Initialize repositories
	carrierRepo := repository.NewCarrierRepository(dbpool)
	routeRepo := repository.NewRouteRepository(dbpool)
	webrtcRepo := repository.NewWebRTCRepository(dbpool)

	// Initialize services with caching
	carrierService := service.NewCarrierService(service.CarrierServiceConfig{
		Repo:     carrierRepo,
		Cache:    appCache,
		CacheTTL: cfg.CacheDefaultTTL,
	})
	routeService := service.NewRouteService(routeRepo)
	webrtcService := service.NewWebRTCService(service.WebRTCConfig{
		Repo:       webrtcRepo,
		DefaultTTL: cfg.CacheDefaultTTL,
	})

	// Initialize kdb+ analytics service
	var kdbAnalytics *kdb.AnalyticsService
	if cfg.IsKDBEnabled() {
		kdbAnalytics, err = kdb.NewAnalyticsService(&kdb.AnalyticsConfig{
			KdbHost:           cfg.KDBHost,
			KdbPort:           cfg.KDBPort,
			GatewayHost:       cfg.KDBGatewayHost,
			GatewayPort:       cfg.KDBGatewayPort,
			TickerplantHost:   cfg.KDBTickerplantHost,
			TickerplantPort:   cfg.KDBTickerplantPort,
			RdbHost:           cfg.KDBRdbHost,
			RdbPort:           cfg.KDBRdbPort,
			Enabled:           true,
			ConnectionTimeout: cfg.KDBConnectionTimeout,
		})
		if err != nil {
			logger.Warn("failed to initialize kdb+ analytics, continuing without it",
				zap.Error(err),
			)
		} else {
			defer kdbAnalytics.Close()
			logger.Info("kdb+ analytics service initialized",
				zap.String("gateway", cfg.KDBGatewayHost),
				zap.Int("gateway_port", cfg.KDBGatewayPort),
			)
		}
	}

	// Create router with all middleware and services
	router := httpserver.NewRouter(httpserver.RouterConfig{
		CarrierService:  carrierService,
		RouteService:    routeService,
		WebRTCService:   webrtcService,
		KDBAnalytics:    kdbAnalytics,
		Logger:          logger,
		RateLimiter:     rateLimiter,
		CircuitBreakers: circuitBreakers,
		WorkerPool:      workerPool,
	})

	// Create HTTP server with optimized settings
	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      router,
		ReadTimeout:  cfg.ReadTimeout,
		WriteTimeout: cfg.WriteTimeout,
		IdleTimeout:  cfg.IdleTimeout,
		// Enable HTTP/2
		// TLSConfig: &tls.Config{...},
	}

	// Start server in goroutine
	serverErrors := make(chan error, 1)
	go func() {
		logger.Info("starting HTTP server",
			zap.String("port", cfg.Port),
			zap.String("database_type", string(cfg.DBType)),
			zap.String("cache_type", string(cfg.CacheType)),
			zap.Int("db_max_conns", int(cfg.DBMaxConns)),
			zap.Int("worker_pool_size", cfg.WorkerPoolSize),
			zap.Bool("cache_enabled", cfg.CacheEnabled),
			zap.Bool("rate_limit_enabled", cfg.RateLimitEnabled),
		)
		if cfg.IsYugabyteDB() {
			logger.Info("using YugabyteDB distributed SQL database",
				zap.Bool("follower_reads", cfg.YSQLPreferFollowerReads),
				zap.Int("request_limit", cfg.YSQLRequestLimit),
			)
		}
		if cfg.IsDragonflyDB() {
			logger.Info("using DragonflyDB high-performance cache",
				zap.Int("proactor_threads", cfg.DragonflyProactorThreads),
				zap.Bool("cache_mode", cfg.DragonflyCacheMode),
			)
		}
		if cfg.IsKDBEnabled() && kdbAnalytics != nil {
			logger.Info("using kdb+ for real-time CDR analytics",
				zap.String("gateway", cfg.KDBGatewayHost),
				zap.Int("gateway_port", cfg.KDBGatewayPort),
				zap.String("tickerplant", cfg.KDBTickerplantHost),
				zap.Int("tickerplant_port", cfg.KDBTickerplantPort),
			)
		}
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			serverErrors <- err
		}
	}()

	// Wait for interrupt signal
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)

	select {
	case err := <-serverErrors:
		logger.Fatal("server error", zap.Error(err))
	case sig := <-sigChan:
		logger.Info("received shutdown signal", zap.String("signal", sig.String()))
	}

	// Graceful shutdown
	shutdownCtx, cancel := context.WithTimeout(context.Background(), cfg.ShutdownTimeout)
	defer cancel()

	logger.Info("initiating graceful shutdown...")

	if err := srv.Shutdown(shutdownCtx); err != nil {
		logger.Fatal("server forced to shutdown", zap.Error(err))
	}

	logger.Info("server exited gracefully")
}

// initDatabasePool creates an optimized database connection pool
func initDatabasePool(ctx context.Context, cfg *config.Config) (*pgxpool.Pool, error) {
	// Get the effective database URL based on database type
	dbURL := cfg.DatabaseURL
	dbType := "PostgreSQL"
	if cfg.IsYugabyteDB() {
		dbType = "YugabyteDB"
		// Use YugabyteDB URL if available
		if cfg.YugabyteURL != "" {
			dbURL = cfg.YugabyteURL
		}
	}

	poolConfig, err := pgxpool.ParseConfig(dbURL)
	if err != nil {
		return nil, err
	}

	// Apply optimized pool settings
	poolConfig.MaxConns = cfg.DBMaxConns
	poolConfig.MinConns = cfg.DBMinConns
	poolConfig.MaxConnLifetime = cfg.DBMaxConnLifetime
	poolConfig.MaxConnIdleTime = cfg.DBMaxConnIdleTime
	poolConfig.HealthCheckPeriod = cfg.DBHealthCheckPeriod

	// Connection config optimizations - use simple protocol for better performance

	// YugabyteDB-specific connection parameters
	if cfg.IsYugabyteDB() {
		// YugabyteDB prefers follower reads for read scaling
		if cfg.YSQLPreferFollowerReads {
			poolConfig.ConnConfig.RuntimeParams["yb_read_from_followers"] = "true"
			poolConfig.ConnConfig.RuntimeParams["yb_follower_read_staleness_ms"] = "30000"
		}
		// Enable read committed isolation for better performance
		if cfg.YSQLEnableReadCommitted {
			poolConfig.ConnConfig.RuntimeParams["default_transaction_isolation"] = "read committed"
		}
	}

	log.Printf("Connecting to %s database...", dbType)

	return pgxpool.NewWithConfig(ctx, poolConfig)
}

// initCache initializes the multi-level cache
func initCache(ctx context.Context, cfg *config.Config, logger *zap.Logger) *cache.MultiLevelCache {
	var l2Cache cache.Cache

	// Get the effective cache URL (DragonflyDB or Redis)
	cacheURL := cfg.GetEffectiveCacheURL()
	cacheName := "Redis"
	if cfg.IsDragonflyDB() {
		cacheName = "DragonflyDB"
	}

	// Try to connect to cache (DragonflyDB is Redis-compatible)
	redisCache, err := cache.NewRedisCache(cache.RedisConfig{
		URL:          cacheURL,
		PoolSize:     cfg.CachePoolSize,
		MinIdleConns: cfg.CacheMinIdleConn,
		MaxRetries:   3,
		DialTimeout:  5 * time.Second,
		ReadTimeout:  3 * time.Second,
		WriteTimeout: 3 * time.Second,
		PoolTimeout:  4 * time.Second,
		KeyPrefix:    "vsim:",
	})
	if err != nil {
		logger.Warn("failed to connect to cache, using in-memory cache only",
			zap.String("cache_type", cacheName),
			zap.Error(err),
		)
		l2Cache = cache.NullCache{}
	} else {
		l2Cache = redisCache
		logger.Info("connected to distributed cache",
			zap.String("cache_type", cacheName),
			zap.String("url", cacheURL),
			zap.Int("pool_size", cfg.CachePoolSize),
		)
	}

	// Create multi-level cache (L1: in-memory LRU, L2: DragonflyDB/Redis)
	return cache.NewMultiLevelCache(
		10000,          // L1 capacity
		time.Minute,    // L1 cleanup interval
		30*time.Second, // L1 TTL (shorter than L2)
		l2Cache,
	)
}
