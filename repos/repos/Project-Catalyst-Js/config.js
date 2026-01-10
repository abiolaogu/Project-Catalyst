/**
 * PROJECT CATALYST v4.0 - Configuration Module
 * JavaScript/Node.js Implementation
 * 
 * Centralized configuration for all services
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

module.exports = {
  // API Server Configuration
  api: {
    port: parseInt(process.env.API_PORT) || 8080,
    host: process.env.API_HOST || '0.0.0.0',
    environment: process.env.NODE_ENV || 'production',
    logLevel: process.env.LOG_LEVEL || 'info',
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT) || 30000,
    maxRequestSize: process.env.MAX_REQUEST_SIZE || '10mb',
  },

  // Database Configuration
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'catalyst_db',
    user: process.env.DB_USER || 'catalyst',
    password: process.env.DB_PASSWORD || 'password',
    max: parseInt(process.env.DB_MAX_CONNECTIONS) || 100,
    min: parseInt(process.env.DB_MIN_CONNECTIONS) || 10,
    idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT) || 30000,
    connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 2000,
    statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT) || 30000,
    ssl: process.env.DB_SSL === 'true',
  },

  // Redis Cache Configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    database: parseInt(process.env.REDIS_DB) || 0,
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    enableOfflineQueue: true,
    socket: {
      reconnectStrategy: (retries) => {
        const delay = Math.min(retries * 50, 2000);
        return delay;
      },
    },
  },

  // Kafka Configuration
  kafka: {
    clientId: process.env.KAFKA_CLIENT_ID || 'catalyst-platform',
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    connectionTimeout: parseInt(process.env.KAFKA_CONNECTION_TIMEOUT) || 10000,
    requestTimeout: parseInt(process.env.KAFKA_REQUEST_TIMEOUT) || 30000,
    ssl: process.env.KAFKA_SSL === 'true',
    sasl: process.env.KAFKA_SASL_ENABLED === 'true' ? {
      mechanism: process.env.KAFKA_SASL_MECHANISM || 'plain',
      username: process.env.KAFKA_SASL_USERNAME,
      password: process.env.KAFKA_SASL_PASSWORD,
    } : null,
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-key-change-in-production',
    accessTokenExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '24h',
    refreshTokenExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
    issuer: process.env.JWT_ISSUER || 'catalyst-platform',
    audience: process.env.JWT_AUDIENCE || 'catalyst-api',
  },

  // SMS Gateway Configuration
  sms: {
    maxTPS: parseInt(process.env.SMS_MAX_TPS) || 100000,
    maxRetries: parseInt(process.env.SMS_MAX_RETRIES) || 3,
    retryDelay: parseInt(process.env.SMS_RETRY_DELAY) || 1000,
    batchSize: parseInt(process.env.SMS_BATCH_SIZE) || 1000,
    flushInterval: parseInt(process.env.SMS_FLUSH_INTERVAL) || 1000,
    timeout: parseInt(process.env.SMS_TIMEOUT) || 30000,
  },

  // Billing Configuration
  billing: {
    currency: process.env.BILLING_CURRENCY || 'USD',
    autoInvoice: process.env.BILLING_AUTO_INVOICE === 'true',
    invoiceDay: parseInt(process.env.BILLING_INVOICE_DAY) || 1,
    invoiceTime: process.env.BILLING_INVOICE_TIME || '00:00',
    lowBalanceThreshold: parseFloat(process.env.BILLING_LOW_BALANCE_THRESHOLD) || 100,
    warningThreshold: parseFloat(process.env.BILLING_WARNING_THRESHOLD) || 500,
  },

  // Monitoring Configuration
  monitoring: {
    enablePrometheus: process.env.ENABLE_PROMETHEUS !== 'false',
    prometheusPort: parseInt(process.env.PROMETHEUS_PORT) || 9090,
    enableGrafana: process.env.ENABLE_GRAFANA !== 'false',
    grafanaUrl: process.env.GRAFANA_URL || 'http://localhost:3000',
    metricsInterval: parseInt(process.env.METRICS_INTERVAL) || 60000,
  },

  // Security Configuration
  security: {
    enableSSL: process.env.ENABLE_SSL === 'true',
    certPath: process.env.SSL_CERT_PATH,
    keyPath: process.env.SSL_KEY_PATH,
    enableCORS: process.env.ENABLE_CORS !== 'false',
    corsOrigins: (process.env.CORS_ORIGINS || '*').split(','),
    enableRateLimit: process.env.ENABLE_RATE_LIMIT !== 'false',
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    enableAuditLog: process.env.ENABLE_AUDIT_LOG !== 'false',
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json',
    directory: process.env.LOG_DIRECTORY || './logs',
    maxSize: process.env.LOG_MAX_SIZE || '100m',
    maxFiles: parseInt(process.env.LOG_MAX_FILES) || 14,
    enableConsole: process.env.LOG_ENABLE_CONSOLE !== 'false',
    enableFile: process.env.LOG_ENABLE_FILE !== 'false',
  },

  // Service Configuration
  services: {
    apiGateway: {
      enabled: process.env.SERVICE_API_GATEWAY !== 'false',
      replicas: parseInt(process.env.SERVICE_API_GATEWAY_REPLICAS) || 2,
    },
    smsGateway: {
      enabled: process.env.SERVICE_SMS_GATEWAY !== 'false',
      replicas: parseInt(process.env.SERVICE_SMS_GATEWAY_REPLICAS) || 3,
    },
    billingService: {
      enabled: process.env.SERVICE_BILLING !== 'false',
      replicas: parseInt(process.env.SERVICE_BILLING_REPLICAS) || 1,
    },
    analyticsService: {
      enabled: process.env.SERVICE_ANALYTICS !== 'false',
      replicas: parseInt(process.env.SERVICE_ANALYTICS_REPLICAS) || 1,
    },
  },

  // Feature Flags
  features: {
    enableMultiTenancy: process.env.FEATURE_MULTI_TENANCY !== 'false',
    enableBilling: process.env.FEATURE_BILLING !== 'false',
    enableAnalytics: process.env.FEATURE_ANALYTICS !== 'false',
    enableAudit: process.env.FEATURE_AUDIT !== 'false',
    enableMessagingChannels: {
      sms: process.env.FEATURE_SMS !== 'false',
      whatsapp: process.env.FEATURE_WHATSAPP !== 'false',
      telegram: process.env.FEATURE_TELEGRAM !== 'false',
      viber: process.env.FEATURE_VIBER !== 'false',
      instagram: process.env.FEATURE_INSTAGRAM !== 'false',
      messenger: process.env.FEATURE_MESSENGER !== 'false',
      rcs: process.env.FEATURE_RCS !== 'false',
      xmpp: process.env.FEATURE_XMPP !== 'false',
    },
  },

  // Application Paths
  paths: {
    root: path.resolve(__dirname),
    src: path.resolve(__dirname, 'src'),
    logs: path.resolve(__dirname, 'logs'),
    temp: path.resolve(__dirname, 'temp'),
    uploads: path.resolve(__dirname, 'uploads'),
  },

  // Message Queue Topics
  topics: {
    smsMessages: 'sms-messages',
    billingRecords: 'billing-records',
    notifications: 'notifications',
    auditLogs: 'audit-logs',
    webhooks: 'webhooks',
    dlr: 'delivery-reports',
  },

  // Default Rate Cards (USD)
  rateCards: {
    default: {
      sms: {
        domestic: 0.01,
        international: 0.05,
        longcode: 0.02,
      },
      whatsapp: {
        templateMessage: 0.02,
        sessionMessage: 0.01,
      },
      telegram: 0.003,
      viber: 0.015,
      instagram: 0.02,
      messenger: 0.01,
      rcs: 0.025,
      xmpp: 0.005,
    },
  },

  // Validation Rules
  validation: {
    phoneRegex: /^\+?[1-9]\d{1,14}$/,
    emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireNumbers: true,
    passwordRequireSpecialChars: true,
    maxMessageLength: 160,
    maxBulkMessages: 10000,
  },

  // Timeouts (milliseconds)
  timeouts: {
    apiRequest: 30000,
    databaseQuery: 10000,
    cacheOperation: 5000,
    kafkaProducer: 10000,
    kafkaConsumer: 30000,
    externalAPI: 15000,
  },

  // Retry Configuration
  retry: {
    maxAttempts: 3,
    initialDelay: 1000,
    maxDelay: 30000,
    backoffMultiplier: 2,
  },

  // Export function to validate configuration
  validate() {
    const errors = [];

    if (!this.database.host) errors.push('Database host is required');
    if (!this.redis.host) errors.push('Redis host is required');
    if (!this.kafka.brokers.length) errors.push('Kafka brokers are required');
    if (!this.jwt.secret || this.jwt.secret === 'your-super-secret-key-change-in-production') {
      errors.push('JWT secret must be configured for production');
    }

    if (errors.length > 0) {
      throw new Error(`Configuration validation failed:\n${errors.join('\n')}`);
    }

    return true;
  },

  // Export function to get service config
  getServiceConfig(serviceName) {
    return this.services[serviceName] || null;
  },

  // Export function to check if feature is enabled
  isFeatureEnabled(featurePath) {
    const keys = featurePath.split('.');
    let value = this.features;
    
    for (const key of keys) {
      value = value[key];
      if (value === undefined) return false;
    }
    
    return value !== false;
  },

  // Export function to get rate card
  getRateCard(tenantRateCard = null) {
    return tenantRateCard || this.rateCards.default;
  },
};
