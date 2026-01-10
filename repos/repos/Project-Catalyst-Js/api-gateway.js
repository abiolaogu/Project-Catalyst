/**
 * PROJECT CATALYST v4.0 - API Gateway
 * JavaScript/Node.js Implementation
 * 
 * Express.js based REST API with authentication, SMS routing, billing
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

const config = require('./config');
const { Logger } = require('./logger');
const { dbPool } = require('./database');
const { cacheManager } = require('./cache');
const { KafkaManager } = require('./kafka');

const logger = new Logger('api-gateway');

/**
 * API Gateway Server
 */
class APIGateway {
  constructor() {
    this.app = express();
    this.kafkaManager = new KafkaManager();
    this.setupMiddleware();
    this.setupRoutes();
  }

  /**
   * Setup Express middleware
   */
  setupMiddleware() {
    // Security middleware
    this.app.use(helmet());

    // CORS
    this.app.use(cors({
      origin: config.security.corsOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }));

    // Body parser
    this.app.use(express.json({ limit: config.api.maxRequestSize }));
    this.app.use(express.urlencoded({ limit: config.api.maxRequestSize, extended: true }));

    // Request timeout
    this.app.use((req, res, next) => {
      req.setTimeout(config.api.requestTimeout);
      next();
    });

    // Request logging
    this.app.use((req, res, next) => {
      const startTime = Date.now();

      res.on('finish', () => {
        const duration = Date.now() - startTime;
        logger.httpResponse(req, res, duration);
      });

      logger.httpRequest(req);
      next();
    });

    // Rate limiting
    if (config.security.enableRateLimit) {
      const limiter = rateLimit({
        windowMs: config.security.rateLimitWindowMs,
        max: config.security.rateLimitMaxRequests,
        message: 'Too many requests, please try again later',
        standardHeaders: true,
        legacyHeaders: false,
      });

      this.app.use('/api/', limiter);
    }
  }

  /**
   * Setup routes
   */
  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        service: 'api-gateway',
        timestamp: new Date().toISOString(),
      });
    });

    // Readiness check
    this.app.get('/ready', async (req, res) => {
      try {
        const dbReady = dbPool.isConnected;
        const cacheReady = cacheManager.isConnected;
        const kafkaReady = this.kafkaManager.isConnected;

        const ready = dbReady && cacheReady && kafkaReady;

        res.status(ready ? 200 : 503).json({
          ready,
          services: { database: dbReady, cache: cacheReady, kafka: kafkaReady },
        });
      } catch (err) {
        res.status(503).json({ ready: false, error: err.message });
      }
    });

    // Authentication routes
    this.setupAuthRoutes();

    // SMS routes
    this.setupSMSRoutes();

    // Billing routes
    this.setupBillingRoutes();

    // Analytics routes
    this.setupAnalyticsRoutes();

    // Admin routes
    this.setupAdminRoutes();

    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Endpoint not found' },
      });
    });

    // Error handler
    this.app.use((err, req, res, next) => {
      logger.error('Unhandled error', err, { path: req.path });
      res.status(500).json({
        error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
      });
    });
  }

  /**
   * Setup authentication routes
   */
  setupAuthRoutes() {
    // POST /api/v4/auth/register
    this.app.post('/api/v4/auth/register', async (req, res) => {
      try {
        const { email, password, firstName, lastName } = req.body;

        if (!email || !password || !firstName || !lastName) {
          return res.status(400).json({
            error: { code: 'INVALID_REQUEST', message: 'Missing required fields' },
          });
        }

        // Check if user exists
        const existingUser = await dbPool.query(
          'SELECT id FROM users WHERE email = $1',
          [email]
        );

        if (existingUser.rows.length > 0) {
          return res.status(409).json({
            error: { code: 'USER_EXISTS', message: 'User already exists' },
          });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create tenant and user in transaction
        const result = await dbPool.transaction(async (client) => {
          const tenantResult = await client.query(
            'INSERT INTO tenants (name) VALUES ($1) RETURNING id',
            [`${firstName} ${lastName}'s Tenant`]
          );

          const tenantId = tenantResult.rows[0].id;

          const userResult = await client.query(
            `INSERT INTO users (id, email, password_hash, first_name, last_name, tenant_id, active)
             VALUES ($1, $2, $3, $4, $5, $6, true)
             RETURNING id, email`,
            [uuidv4(), email, hashedPassword, firstName, lastName, tenantId]
          );

          return { user: userResult.rows[0], tenantId };
        });

        const token = this.generateToken(result.user.id, result.tenantId);

        logger.authEvent('REGISTER', result.user.id, result.tenantId, req.ip);

        res.status(201).json({
          status: 'success',
          access_token: token,
          user: { id: result.user.id, email: result.user.email },
        });
      } catch (err) {
        logger.error('Registration error', err);
        res.status(500).json({
          error: { code: 'INTERNAL_ERROR', message: 'Registration failed' },
        });
      }
    });

    // POST /api/v4/auth/login
    this.app.post('/api/v4/auth/login', async (req, res) => {
      try {
        const { email, password } = req.body;

        if (!email || !password) {
          return res.status(400).json({
            error: { code: 'INVALID_REQUEST', message: 'Email and password required' },
          });
        }

        const result = await dbPool.query(
          `SELECT u.id, u.email, u.password_hash, u.tenant_id, t.name
           FROM users u
           JOIN tenants t ON u.tenant_id = t.id
           WHERE u.email = $1 AND u.active = true`,
          [email]
        );

        if (result.rows.length === 0) {
          logger.authEvent('LOGIN_FAILED', null, null, req.ip, { reason: 'USER_NOT_FOUND' });
          return res.status(401).json({
            error: { code: 'AUTH_FAILED', message: 'Invalid credentials' },
          });
        }

        const user = result.rows[0];
        const passwordValid = await bcrypt.compare(password, user.password_hash);

        if (!passwordValid) {
          logger.authEvent('LOGIN_FAILED', user.id, user.tenant_id, req.ip, { reason: 'INVALID_PASSWORD' });
          return res.status(401).json({
            error: { code: 'AUTH_FAILED', message: 'Invalid credentials' },
          });
        }

        const token = this.generateToken(user.id, user.tenant_id);

        logger.authEvent('LOGIN', user.id, user.tenant_id, req.ip);

        res.json({
          status: 'success',
          access_token: token,
          user: { id: user.id, email: user.email },
        });
      } catch (err) {
        logger.error('Login error', err);
        res.status(500).json({
          error: { code: 'INTERNAL_ERROR', message: 'Login failed' },
        });
      }
    });
  }

  /**
   * Setup SMS routes
   */
  setupSMSRoutes() {
    const auth = this.authenticate.bind(this);

    // POST /api/v4/sms/send
    this.app.post('/api/v4/sms/send', auth, async (req, res) => {
      try {
        const startTime = Date.now();
        const { to, from = 'CATALYST', message } = req.body;

        if (!to || !message) {
          return res.status(400).json({
            error: { code: 'INVALID_REQUEST', message: 'Recipient and message required' },
          });
        }

        // Validate phone
        if (!config.validation.phoneRegex.test(to)) {
          return res.status(400).json({
            error: { code: 'INVALID_DESTINATION', message: 'Invalid phone format' },
          });
        }

        const messageId = uuidv4();

        // Store message
        await dbPool.query(
          `INSERT INTO messages (id, tenant_id, destination, source, content, status)
           VALUES ($1, $2, $3, $4, $5, 'PENDING')`,
          [messageId, req.user.tenantId, to, from, message]
        );

        // Publish to Kafka
        await this.kafkaManager.sendMessage(config.topics.smsMessages, {
          key: messageId,
          value: JSON.stringify({
            messageId,
            tenantId: req.user.tenantId,
            destination: to,
            source: from,
            content: message,
            timestamp: new Date().toISOString(),
          }),
        });

        const duration = Date.now() - startTime;
        logger.metric('sms_send_duration', duration, 'ms', { tenantId: req.user.tenantId });

        res.status(202).json({
          status: 'accepted',
          message_id: messageId,
          to,
          from,
          cost: 1,
          currency: 'USD',
        });
      } catch (err) {
        logger.error('SMS send error', err, { tenantId: req.user.tenantId });
        res.status(500).json({
          error: { code: 'INTERNAL_ERROR', message: 'Failed to send SMS' },
        });
      }
    });

    // GET /api/v4/sms/:messageId/status
    this.app.get('/api/v4/sms/:messageId/status', auth, async (req, res) => {
      try {
        const { messageId } = req.params;

        // Try cache first
        const cached = await cacheManager.get(`sms:status:${messageId}`);
        if (cached) {
          return res.json(cached);
        }

        const result = await dbPool.query(
          'SELECT id, destination, status, created_at FROM messages WHERE id = $1 AND tenant_id = $2',
          [messageId, req.user.tenantId]
        );

        if (result.rows.length === 0) {
          return res.status(404).json({
            error: { code: 'NOT_FOUND', message: 'Message not found' },
          });
        }

        const message = result.rows[0];
        const response = {
          message_id: message.id,
          status: message.status,
          destination: message.destination,
          created_at: message.created_at,
        };

        // Cache if final state
        if (['DELIVERED', 'FAILED'].includes(message.status)) {
          await cacheManager.set(`sms:status:${messageId}`, response, 3600);
        }

        res.json(response);
      } catch (err) {
        logger.error('Status check error', err);
        res.status(500).json({
          error: { code: 'INTERNAL_ERROR', message: 'Status check failed' },
        });
      }
    });
  }

  /**
   * Setup billing routes
   */
  setupBillingRoutes() {
    const auth = this.authenticate.bind(this);

    // GET /api/v4/billing/balance
    this.app.get('/api/v4/billing/balance', auth, async (req, res) => {
      try {
        const result = await dbPool.query(
          'SELECT balance, currency FROM tenant_balances WHERE tenant_id = $1',
          [req.user.tenantId]
        );

        if (result.rows.length === 0) {
          return res.status(404).json({
            error: { code: 'NOT_FOUND', message: 'Balance not found' },
          });
        }

        const balance = result.rows[0];

        res.json({
          tenant_id: req.user.tenantId,
          balance: balance.balance,
          currency: balance.currency,
        });
      } catch (err) {
        logger.error('Balance query error', err);
        res.status(500).json({
          error: { code: 'INTERNAL_ERROR', message: 'Balance query failed' },
        });
      }
    });
  }

  /**
   * Setup analytics routes
   */
  setupAnalyticsRoutes() {
    const auth = this.authenticate.bind(this);

    // GET /api/v4/analytics/dashboard
    this.app.get('/api/v4/analytics/dashboard', auth, async (req, res) => {
      try {
        const result = await dbPool.query(
          `SELECT 
             COUNT(*) as total_messages,
             SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) as delivered,
             SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) as failed
           FROM messages
           WHERE tenant_id = $1 AND created_at > NOW() - INTERVAL '24 hours'`,
          [req.user.tenantId]
        );

        const stats = result.rows[0];

        res.json({
          period: '24_hours',
          total_messages: parseInt(stats.total_messages) || 0,
          delivered: parseInt(stats.delivered) || 0,
          failed: parseInt(stats.failed) || 0,
          delivery_rate: stats.total_messages > 0
            ? ((stats.delivered / stats.total_messages) * 100).toFixed(2) + '%'
            : '0%',
        });
      } catch (err) {
        logger.error('Dashboard query error', err);
        res.status(500).json({
          error: { code: 'INTERNAL_ERROR', message: 'Dashboard query failed' },
        });
      }
    });
  }

  /**
   * Setup admin routes
   */
  setupAdminRoutes() {
    // GET /metrics
    this.app.get('/metrics', (req, res) => {
      const dbStats = dbPool.getStats();
      const cacheStats = cacheManager.getStats();
      const kafkaStats = this.kafkaManager.getStats();

      res.json({
        timestamp: new Date().toISOString(),
        database: dbStats,
        cache: cacheStats,
        kafka: kafkaStats,
      });
    });

    // GET /stats
    this.app.get('/stats', (req, res) => {
      res.json({
        service: 'api-gateway',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        timestamp: new Date().toISOString(),
      });
    });
  }

  /**
   * Generate JWT token
   */
  generateToken(userId, tenantId) {
    return jwt.sign(
      { userId, tenantId },
      config.jwt.secret,
      { expiresIn: config.jwt.accessTokenExpiry }
    );
  }

  /**
   * Authenticate middleware
   */
  authenticate(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: { code: 'MISSING_TOKEN', message: 'Token required' },
      });
    }

    jwt.verify(token, config.jwt.secret, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          error: { code: 'INVALID_TOKEN', message: 'Invalid token' },
        });
      }

      req.user = decoded;
      next();
    });
  }

  /**
   * Start server
   */
  async start() {
    try {
      // Initialize dependencies
      await dbPool.initialize();
      await cacheManager.initialize();
      await this.kafkaManager.initialize();

      // Start server
      const server = this.app.listen(config.api.port, config.api.host, () => {
        logger.info(`API Gateway running on ${config.api.host}:${config.api.port}`);
      });

      // Graceful shutdown
      process.on('SIGTERM', async () => {
        logger.info('SIGTERM received, shutting down');
        server.close(async () => {
          await this.kafkaManager.close();
          await cacheManager.close();
          await dbPool.close();
          process.exit(0);
        });
      });

      return server;
    } catch (err) {
      logger.fatal('Failed to start API Gateway', err);
      process.exit(1);
    }
  }
}

module.exports = { APIGateway };

// Start server if run directly
if (require.main === module) {
  const gateway = new APIGateway();
  gateway.start();
}
