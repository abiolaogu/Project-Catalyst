/**
 * PROJECT CATALYST v4.0 - Logger Module
 * JavaScript/Node.js Implementation
 * 
 * Comprehensive logging system with Winston and Pino
 */

const winston = require('winston');
const pino = require('pino');
const fs = require('fs');
const path = require('path');
const config = require('./config');

// Ensure log directory exists
if (!fs.existsSync(config.logging.directory)) {
  fs.mkdirSync(config.logging.directory, { recursive: true });
}

// Winston Logger Configuration
const winstonLogger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'catalyst-platform' },
  transports: [],
});

// File transports
if (config.logging.enableFile) {
  winstonLogger.add(
    new winston.transports.File({
      filename: path.join(config.logging.directory, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: config.logging.maxFiles,
    })
  );

  winstonLogger.add(
    new winston.transports.File({
      filename: path.join(config.logging.directory, 'combined.log'),
      maxsize: 5242880,
      maxFiles: config.logging.maxFiles,
    })
  );
}

// Console transport
if (config.logging.enableConsole) {
  winstonLogger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, ...rest }) => {
          const meta = Object.keys(rest).length ? JSON.stringify(rest, null, 2) : '';
          return `${timestamp} [${level}]: ${message} ${meta}`;
        })
      ),
    })
  );
}

// Pino Logger Configuration
const pinoLogger = pino({
  level: config.logging.level,
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
      singleLine: false,
    },
  },
});

/**
 * Logger Module - Unified logging interface
 */
class Logger {
  constructor(serviceName = 'catalyst-platform') {
    this.serviceName = serviceName;
    this.winstonLogger = winstonLogger;
    this.pinoLogger = pinoLogger.child({ service: serviceName });
  }

  /**
   * Log info level
   */
  info(message, metadata = {}) {
    const data = { ...metadata, service: this.serviceName, timestamp: new Date().toISOString() };
    this.winstonLogger.info(message, data);
    this.pinoLogger.info(data, message);
  }

  /**
   * Log debug level
   */
  debug(message, metadata = {}) {
    const data = { ...metadata, service: this.serviceName };
    this.winstonLogger.debug(message, data);
    this.pinoLogger.debug(data, message);
  }

  /**
   * Log warning level
   */
  warn(message, metadata = {}) {
    const data = { ...metadata, service: this.serviceName, timestamp: new Date().toISOString() };
    this.winstonLogger.warn(message, data);
    this.pinoLogger.warn(data, message);
  }

  /**
   * Log error level
   */
  error(message, error = null, metadata = {}) {
    const data = {
      ...metadata,
      service: this.serviceName,
      timestamp: new Date().toISOString(),
      error: error ? {
        message: error.message,
        stack: error.stack,
        code: error.code,
      } : null,
    };
    this.winstonLogger.error(message, data);
    this.pinoLogger.error(data, message);
  }

  /**
   * Log fatal/critical errors
   */
  fatal(message, error = null, metadata = {}) {
    const data = {
      ...metadata,
      service: this.serviceName,
      timestamp: new Date().toISOString(),
      severity: 'CRITICAL',
      error: error ? {
        message: error.message,
        stack: error.stack,
        code: error.code,
      } : null,
    };
    this.winstonLogger.error(message, data);
    this.pinoLogger.error(data, message);
  }

  /**
   * Log HTTP request
   */
  httpRequest(req, metadata = {}) {
    const data = {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      userId: req.user?.id,
      tenantId: req.user?.tenantId,
      ...metadata,
    };
    this.debug(`HTTP ${req.method} ${req.path}`, data);
  }

  /**
   * Log HTTP response
   */
  httpResponse(req, res, duration, metadata = {}) {
    const data = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      size: res.get('content-length'),
      userId: req.user?.id,
      tenantId: req.user?.tenantId,
      ...metadata,
    };
    
    if (res.statusCode >= 400) {
      this.warn(`HTTP ${req.method} ${req.path} ${res.statusCode}`, data);
    } else {
      this.debug(`HTTP ${req.method} ${req.path} ${res.statusCode}`, data);
    }
  }

  /**
   * Log database query
   */
  databaseQuery(query, duration, metadata = {}) {
    const data = {
      query: query.substring(0, 200),
      duration: `${duration}ms`,
      ...metadata,
    };
    this.debug('Database query executed', data);
  }

  /**
   * Log cache operation
   */
  cacheOperation(operation, key, duration, hit = false, metadata = {}) {
    const data = {
      operation,
      key,
      duration: `${duration}ms`,
      hit,
      ...metadata,
    };
    this.debug('Cache operation', data);
  }

  /**
   * Log message processing
   */
  messageProcessing(messageId, status, duration, metadata = {}) {
    const data = {
      messageId,
      status,
      duration: `${duration}ms`,
      ...metadata,
    };
    this.info(`Message ${status}`, data);
  }

  /**
   * Log billing event
   */
  billingEvent(eventType, tenantId, amount, metadata = {}) {
    const data = {
      eventType,
      tenantId,
      amount,
      currency: config.billing.currency,
      timestamp: new Date().toISOString(),
      ...metadata,
    };
    this.info(`Billing: ${eventType}`, data);
  }

  /**
   * Log authentication event
   */
  authEvent(eventType, userId, tenantId, ip, metadata = {}) {
    const data = {
      eventType,
      userId,
      tenantId,
      ip,
      timestamp: new Date().toISOString(),
      ...metadata,
    };
    this.warn(`Auth: ${eventType}`, data);
  }

  /**
   * Log performance metric
   */
  metric(metricName, value, unit = '', metadata = {}) {
    const data = {
      metricName,
      value,
      unit,
      timestamp: new Date().toISOString(),
      ...metadata,
    };
    this.debug(`Metric: ${metricName} = ${value}${unit}`, data);
  }

  /**
   * Log audit event
   */
  auditLog(action, actor, resource, changes, metadata = {}) {
    const data = {
      action,
      actor,
      resource,
      changes,
      timestamp: new Date().toISOString(),
      ...metadata,
    };
    this.info(`Audit: ${action}`, data);
  }

  /**
   * Create child logger
   */
  child(metadata = {}) {
    const childLogger = new Logger(this.serviceName);
    childLogger.metadata = metadata;
    return childLogger;
  }

  /**
   * Get logger instance
   */
  static getInstance(serviceName = 'catalyst-platform') {
    if (!Logger.instance) {
      Logger.instance = new Logger(serviceName);
    }
    return Logger.instance;
  }
}

/**
 * Create specialized loggers for different modules
 */
const createModuleLogger = (moduleName) => {
  return new Logger(moduleName);
};

module.exports = {
  Logger,
  createModuleLogger,
  winstonLogger,
  pinoLogger,
};
