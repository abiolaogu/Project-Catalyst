package config

import (
	"os"
	"strconv"
	"time"
)

// DatabaseType represents the type of database being used
type DatabaseType string

const (
	DatabaseTypePostgres DatabaseType = "postgres"
	DatabaseTypeYugabyte DatabaseType = "yugabytedb"
)

// CacheType represents the type of cache being used
type CacheType string

const (
	CacheTypeRedis     CacheType = "redis"
	CacheTypeDragonfly CacheType = "dragonfly"
)

// Config holds all application configuration
type Config struct {
	// Server settings
	Port            string
	ReadTimeout     time.Duration
	WriteTimeout    time.Duration
	IdleTimeout     time.Duration
	ShutdownTimeout time.Duration

	// Database settings
	DatabaseURL         string
	DBType              DatabaseType
	DBMaxConns          int32
	DBMinConns          int32
	DBMaxConnLifetime   time.Duration
	DBMaxConnIdleTime   time.Duration
	DBHealthCheckPeriod time.Duration

	// YugabyteDB specific settings
	YugabyteURL             string
	YSQLPreferFollowerReads bool
	YSQLRequestLimit        int
	YSQLNumShardsPerTServer int
	YSQLEnableReadCommitted bool

	// Cache settings (Redis/DragonflyDB)
	CacheURL         string
	CacheType        CacheType
	CachePoolSize    int
	CacheMinIdleConn int
	CacheTTL         time.Duration

	// Legacy Redis settings (for backward compatibility)
	RedisURL         string
	RedisPoolSize    int
	RedisMinIdleConn int
	RedisCacheTTL    time.Duration

	// DragonflyDB specific settings
	DragonflyURL             string
	DragonflyProactorThreads int
	DragonflyCacheMode       bool

	// Rate limiting
	RateLimitEnabled  bool
	RateLimitRequests int
	RateLimitWindow   time.Duration
	RateLimitBurst    int

	// Worker pool settings
	WorkerPoolSize    int
	WorkerQueueSize   int
	WorkerBatchSize   int
	WorkerFlushPeriod time.Duration

	// Cache feature settings
	CacheEnabled       bool
	CacheDefaultTTL    time.Duration
	CacheCleanupPeriod time.Duration

	// Circuit breaker settings
	CircuitBreakerEnabled     bool
	CircuitBreakerThreshold   int
	CircuitBreakerTimeout     time.Duration
	CircuitBreakerHalfOpenMax int

	// Performance tuning
	EnableQueryPrepare    bool
	EnableBatchOperations bool
	MaxBatchSize          int
	QueryTimeout          time.Duration

	// kdb+ Time-Series Analytics
	KDBEnabled           bool
	KDBHost              string
	KDBPort              int
	KDBGatewayHost       string
	KDBGatewayPort       int
	KDBTickerplantHost   string
	KDBTickerplantPort   int
	KDBRdbHost           string
	KDBRdbPort           int
	KDBConnectionTimeout time.Duration
}

// Load initializes configuration from environment variables with sensible defaults
func Load() (*Config, error) {
	// Determine database type
	dbType := DatabaseType(getEnv("DB_TYPE", "yugabytedb"))
	if dbType != DatabaseTypeYugabyte && dbType != DatabaseTypePostgres {
		dbType = DatabaseTypeYugabyte // Default to YugabyteDB
	}

	// Determine cache type
	cacheType := CacheType(getEnv("CACHE_TYPE", "dragonfly"))
	if cacheType != CacheTypeDragonfly && cacheType != CacheTypeRedis {
		cacheType = CacheTypeDragonfly // Default to DragonflyDB
	}

	cfg := &Config{
		// Server defaults
		Port:            getEnv("PORT", "8080"),
		ReadTimeout:     parseDurationOrDefault("READ_TIMEOUT", 15*time.Second),
		WriteTimeout:    parseDurationOrDefault("WRITE_TIMEOUT", 15*time.Second),
		IdleTimeout:     parseDurationOrDefault("IDLE_TIMEOUT", 60*time.Second),
		ShutdownTimeout: parseDurationOrDefault("SHUTDOWN_TIMEOUT", 10*time.Second),

		// Database defaults - optimized for high throughput
		DatabaseURL:         getEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5433/voice_switch?sslmode=disable"),
		DBType:              dbType,
		DBMaxConns:          int32(getEnvInt("DB_MAX_CONNS", 100)),
		DBMinConns:          int32(getEnvInt("DB_MIN_CONNS", 20)),
		DBMaxConnLifetime:   parseDurationOrDefault("DB_MAX_CONN_LIFETIME", 30*time.Minute),
		DBMaxConnIdleTime:   parseDurationOrDefault("DB_MAX_CONN_IDLE_TIME", 5*time.Minute),
		DBHealthCheckPeriod: parseDurationOrDefault("DB_HEALTH_CHECK_PERIOD", 30*time.Second),

		// YugabyteDB specific defaults
		YugabyteURL:             getEnv("YUGABYTE_URL", "postgres://postgres:postgres@localhost:5433/voice_switch?sslmode=disable"),
		YSQLPreferFollowerReads: getEnvBool("YSQL_PREFER_FOLLOWER_READS", true),
		YSQLRequestLimit:        getEnvInt("YSQL_REQUEST_LIMIT", 1024),
		YSQLNumShardsPerTServer: getEnvInt("YSQL_NUM_SHARDS_PER_TSERVER", 2),
		YSQLEnableReadCommitted: getEnvBool("YSQL_ENABLE_READ_COMMITTED", true),

		// Cache settings (supports both Redis and DragonflyDB)
		CacheURL:         getEnv("CACHE_URL", getEnv("DRAGONFLY_URL", getEnv("REDIS_URL", "redis://localhost:6379/0"))),
		CacheType:        cacheType,
		CachePoolSize:    getEnvInt("CACHE_POOL_SIZE", getEnvInt("REDIS_POOL_SIZE", 50)),
		CacheMinIdleConn: getEnvInt("CACHE_MIN_IDLE_CONN", getEnvInt("REDIS_MIN_IDLE_CONN", 10)),
		CacheTTL:         parseDurationOrDefault("CACHE_TTL", parseDurationOrDefault("REDIS_CACHE_TTL", 5*time.Minute)),

		// Legacy Redis settings (for backward compatibility)
		RedisURL:         getEnv("REDIS_URL", "redis://localhost:6379/0"),
		RedisPoolSize:    getEnvInt("REDIS_POOL_SIZE", 50),
		RedisMinIdleConn: getEnvInt("REDIS_MIN_IDLE_CONN", 10),
		RedisCacheTTL:    parseDurationOrDefault("REDIS_CACHE_TTL", 5*time.Minute),

		// DragonflyDB specific defaults
		DragonflyURL:             getEnv("DRAGONFLY_URL", getEnv("REDIS_URL", "redis://localhost:6379/0")),
		DragonflyProactorThreads: getEnvInt("DRAGONFLY_PROACTOR_THREADS", 2),
		DragonflyCacheMode:       getEnvBool("DRAGONFLY_CACHE_MODE", true),

		// Rate limiting defaults
		RateLimitEnabled:  getEnvBool("RATE_LIMIT_ENABLED", true),
		RateLimitRequests: getEnvInt("RATE_LIMIT_REQUESTS", 1000),
		RateLimitWindow:   parseDurationOrDefault("RATE_LIMIT_WINDOW", time.Minute),
		RateLimitBurst:    getEnvInt("RATE_LIMIT_BURST", 100),

		// Worker pool defaults
		WorkerPoolSize:    getEnvInt("WORKER_POOL_SIZE", 50),
		WorkerQueueSize:   getEnvInt("WORKER_QUEUE_SIZE", 10000),
		WorkerBatchSize:   getEnvInt("WORKER_BATCH_SIZE", 100),
		WorkerFlushPeriod: parseDurationOrDefault("WORKER_FLUSH_PERIOD", 100*time.Millisecond),

		// Cache feature defaults
		CacheEnabled:       getEnvBool("CACHE_ENABLED", true),
		CacheDefaultTTL:    parseDurationOrDefault("CACHE_DEFAULT_TTL", 5*time.Minute),
		CacheCleanupPeriod: parseDurationOrDefault("CACHE_CLEANUP_PERIOD", 10*time.Minute),

		// Circuit breaker defaults
		CircuitBreakerEnabled:     getEnvBool("CIRCUIT_BREAKER_ENABLED", true),
		CircuitBreakerThreshold:   getEnvInt("CIRCUIT_BREAKER_THRESHOLD", 5),
		CircuitBreakerTimeout:     parseDurationOrDefault("CIRCUIT_BREAKER_TIMEOUT", 30*time.Second),
		CircuitBreakerHalfOpenMax: getEnvInt("CIRCUIT_BREAKER_HALF_OPEN_MAX", 3),

		// Performance tuning defaults
		EnableQueryPrepare:    getEnvBool("ENABLE_QUERY_PREPARE", true),
		EnableBatchOperations: getEnvBool("ENABLE_BATCH_OPERATIONS", true),
		MaxBatchSize:          getEnvInt("MAX_BATCH_SIZE", 1000),
		QueryTimeout:          parseDurationOrDefault("QUERY_TIMEOUT", 5*time.Second),

		// kdb+ Time-Series Analytics defaults
		KDBEnabled:           getEnvBool("KDB_ANALYTICS_ENABLED", true),
		KDBHost:              getEnv("KDB_HOST", "localhost"),
		KDBPort:              getEnvInt("KDB_PORT", 5000),
		KDBGatewayHost:       getEnv("KDB_GATEWAY_HOST", "localhost"),
		KDBGatewayPort:       getEnvInt("KDB_GATEWAY_PORT", 5010),
		KDBTickerplantHost:   getEnv("KDB_TICKERPLANT_HOST", "localhost"),
		KDBTickerplantPort:   getEnvInt("KDB_TICKERPLANT_PORT", 5011),
		KDBRdbHost:           getEnv("KDB_RDB_HOST", "localhost"),
		KDBRdbPort:           getEnvInt("KDB_RDB_PORT", 5012),
		KDBConnectionTimeout: parseDurationOrDefault("KDB_CONNECTION_TIMEOUT", 30*time.Second),
	}

	return cfg, nil
}

// IsYugabyteDB returns true if the database type is YugabyteDB
func (c *Config) IsYugabyteDB() bool {
	return c.DBType == DatabaseTypeYugabyte
}

// IsDragonflyDB returns true if the cache type is DragonflyDB
func (c *Config) IsDragonflyDB() bool {
	return c.CacheType == CacheTypeDragonfly
}

// GetEffectiveDatabaseURL returns the appropriate database URL based on DB type
func (c *Config) GetEffectiveDatabaseURL() string {
	if c.IsYugabyteDB() && c.YugabyteURL != "" {
		return c.YugabyteURL
	}
	return c.DatabaseURL
}

// GetEffectiveCacheURL returns the appropriate cache URL based on cache type
func (c *Config) GetEffectiveCacheURL() string {
	if c.IsDragonflyDB() && c.DragonflyURL != "" {
		return c.DragonflyURL
	}
	if c.CacheURL != "" {
		return c.CacheURL
	}
	return c.RedisURL
}

// IsKDBEnabled returns true if kdb+ analytics is enabled
func (c *Config) IsKDBEnabled() bool {
	return c.KDBEnabled
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		return value
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		if i, err := strconv.Atoi(value); err == nil {
			return i
		}
	}
	return fallback
}

func getEnvBool(key string, fallback bool) bool {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		if b, err := strconv.ParseBool(value); err == nil {
			return b
		}
	}
	return fallback
}

func parseDurationOrDefault(key string, defaultValue time.Duration) time.Duration {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		if d, err := time.ParseDuration(value); err == nil {
			return d
		}
	}
	return defaultValue
}
