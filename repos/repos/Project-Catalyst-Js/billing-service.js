/**
 * PROJECT CATALYST v4.0 - Billing Service
 * JavaScript/Node.js Implementation
 * 
 * Real-time billing, invoicing, and revenue management
 */

const cron = require('node-cron');
const config = require('./config');
const { Logger } = require('./logger');
const { dbPool } = require('./database');
const { cacheManager } = require('./cache');
const { KafkaManager } = require('./kafka');

const logger = new Logger('billing-service');

/**
 * Billing Service
 */
class BillingService {
  constructor() {
    this.kafkaManager = new KafkaManager();
    this.running = false;
    this.metrics = {
      recordsCreated: 0,
      invoicesGenerated: 0,
      totalRevenue: 0,
      startTime: Date.now(),
    };
  }

  /**
   * Initialize Billing Service
   */
  async initialize() {
    try {
      logger.info('Initializing Billing Service...');

      await dbPool.initialize();
      await cacheManager.initialize();
      await this.kafkaManager.initialize();

      this.running = true;

      logger.info('Billing Service initialized successfully');

      return true;
    } catch (err) {
      logger.fatal('Failed to initialize Billing Service', err);
      throw err;
    }
  }

  /**
   * Start processing billing events
   */
  async startProcessing() {
    try {
      // Subscribe to SMS messages for billing
      await this.kafkaManager.createConsumer(
        'catalyst-billing-service-group',
        config.topics.smsMessages,
        this.processBillingEvent.bind(this)
      );

      // Setup cron jobs
      this.setupCronJobs();

      logger.info('Billing Service started processing events');
    } catch (err) {
      logger.fatal('Failed to start processing', err);
      throw err;
    }
  }

  /**
   * Process billing event
   */
  async processBillingEvent(message) {
    try {
      const { messageId, tenantId, destination } = message.value;

      // Create billing record for sent message
      await this.createBillingRecord({
        messageId,
        tenantId,
        destination,
        channel: 'sms',
      });
    } catch (err) {
      logger.error('Error processing billing event', err);
    }
  }

  /**
   * Create billing record
   */
  async createBillingRecord(data) {
    try {
      const { messageId, tenantId, destination, channel } = data;

      // Get rate card
      const rateCardResult = await dbPool.query(
        `SELECT rates FROM rate_cards
         WHERE tenant_id = $1 OR tenant_id IS NULL
         ORDER BY tenant_id DESC NULLS LAST
         LIMIT 1`,
        [tenantId]
      );

      if (rateCardResult.rows.length === 0) {
        logger.warn('No rate card found for tenant', { tenantId });
        return;
      }

      const rates = rateCardResult.rows[0].rates || config.rateCards.default;

      // Calculate cost
      let cost = 0;
      if (channel === 'sms') {
        cost = this.isDomestic(destination, tenantId)
          ? rates.sms.domestic
          : rates.sms.international;
      } else {
        cost = 0.01;
      }

      // Create billing record
      const recordResult = await dbPool.query(
        `INSERT INTO billing_records (id, message_id, tenant_id, channel, cost, currency, status)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, 'CHARGED')
         RETURNING id`,
        [messageId, tenantId, channel, cost, config.billing.currency]
      );

      const recordId = recordResult.rows[0].id;

      // Deduct from balance
      await dbPool.query(
        `UPDATE tenant_balances
         SET balance = balance - $1, updated_at = NOW()
         WHERE tenant_id = $2`,
        [cost, tenantId]
      );

      // Check balance threshold
      const balanceResult = await dbPool.query(
        `SELECT balance, warning_threshold FROM tenant_balances WHERE tenant_id = $1`,
        [tenantId]
      );

      if (balanceResult.rows.length > 0) {
        const { balance, warning_threshold } = balanceResult.rows[0];

        if (balance < warning_threshold) {
          await this.sendLowBalanceNotification(tenantId, balance);
        }
      }

      this.metrics.recordsCreated++;
      this.metrics.totalRevenue += cost;

      logger.info('Billing record created', {
        recordId,
        messageId,
        tenantId,
        cost,
      });
    } catch (err) {
      logger.error('Error creating billing record', err);
    }
  }

  /**
   * Generate monthly invoice
   */
  async generateInvoice(tenantId, month, year) {
    try {
      logger.info('Generating invoice', { tenantId, month, year });

      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      // Get billing records
      const recordsResult = await dbPool.query(
        `SELECT channel, cost FROM billing_records
         WHERE tenant_id = $1
         AND created_at BETWEEN $2 AND $3`,
        [tenantId, startDate, endDate]
      );

      const records = recordsResult.rows;

      if (records.length === 0) {
        logger.info('No billing records for invoice', { tenantId });
        return null;
      }

      const totalAmount = records.reduce((sum, r) => sum + r.cost, 0);

      // Create line items
      const lineItems = {};
      records.forEach((record) => {
        if (!lineItems[record.channel]) {
          lineItems[record.channel] = { volume: 0, subtotal: 0 };
        }
        lineItems[record.channel].volume += 1;
        lineItems[record.channel].subtotal += record.cost;
      });

      // Create invoice
      const invoiceResult = await dbPool.query(
        `INSERT INTO invoices (id, tenant_id, period_start, period_end, total_amount, currency, status, line_items)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, 'DRAFT', $6)
         RETURNING id`,
        [
          tenantId,
          startDate,
          endDate,
          totalAmount,
          config.billing.currency,
          JSON.stringify(lineItems),
        ]
      );

      const invoiceId = invoiceResult.rows[0].id;

      // Send notification
      await this.sendInvoiceNotification(tenantId, invoiceId);

      this.metrics.invoicesGenerated++;

      logger.info('Invoice generated', { invoiceId, tenantId, totalAmount });

      return invoiceId;
    } catch (err) {
      logger.error('Error generating invoice', err);
      throw err;
    }
  }

  /**
   * Send low balance notification
   */
  async sendLowBalanceNotification(tenantId, balance) {
    try {
      const tenantResult = await dbPool.query(
        'SELECT email, name FROM tenants WHERE id = $1',
        [tenantId]
      );

      if (tenantResult.rows.length === 0) return;

      const tenant = tenantResult.rows[0];

      logger.billingEvent('LOW_BALANCE', tenantId, balance, {
        tenantName: tenant.name,
        tenantEmail: tenant.email,
      });

      // Send via Kafka notification topic
      await this.kafkaManager.sendMessage(config.topics.notifications, {
        key: `low-balance-${tenantId}`,
        value: JSON.stringify({
          type: 'LOW_BALANCE_WARNING',
          tenantId,
          tenantName: tenant.name,
          tenantEmail: tenant.email,
          balance,
          threshold: config.billing.lowBalanceThreshold,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (err) {
      logger.error('Error sending low balance notification', err);
    }
  }

  /**
   * Send invoice notification
   */
  async sendInvoiceNotification(tenantId, invoiceId) {
    try {
      const tenantResult = await dbPool.query(
        'SELECT email, name FROM tenants WHERE id = $1',
        [tenantId]
      );

      if (tenantResult.rows.length === 0) return;

      const tenant = tenantResult.rows[0];

      await this.kafkaManager.sendMessage(config.topics.notifications, {
        key: `invoice-${invoiceId}`,
        value: JSON.stringify({
          type: 'INVOICE_GENERATED',
          tenantId,
          invoiceId,
          tenantName: tenant.name,
          tenantEmail: tenant.email,
          timestamp: new Date().toISOString(),
        }),
      });

      logger.info('Invoice notification sent', { invoiceId, tenantId });
    } catch (err) {
      logger.error('Error sending invoice notification', err);
    }
  }

  /**
   * Check if phone is domestic
   */
  isDomestic(destination, tenantId) {
    // Simplified check - in production, use tenant configuration
    const domesticPrefixes = ['+254', '+27', '+256'];
    return domesticPrefixes.some((prefix) => destination.startsWith(prefix));
  }

  /**
   * Setup cron jobs
   */
  setupCronJobs() {
    // Generate invoices on first day of month at 1 AM
    cron.schedule('0 1 1 * *', async () => {
      logger.info('Running monthly invoice generation...');

      try {
        const now = new Date();
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const tenantsResult = await dbPool.query(
          'SELECT id FROM tenants WHERE active = true'
        );

        for (const tenant of tenantsResult.rows) {
          try {
            await this.generateInvoice(
              tenant.id,
              lastMonth.getMonth() + 1,
              lastMonth.getFullYear()
            );
          } catch (err) {
            logger.error('Error generating invoice for tenant', err, { tenantId: tenant.id });
          }
        }
      } catch (err) {
        logger.error('Error in invoice generation cron job', err);
      }
    });

    // Reconcile billing records hourly
    cron.schedule('0 * * * *', async () => {
      logger.info('Running billing reconciliation...');

      try {
        const result = await dbPool.query(
          'SELECT COUNT(*) as count FROM billing_records WHERE status = $1',
          ['PENDING']
        );

        logger.info('Billing reconciliation complete', {
          pendingRecords: result.rows[0].count,
        });
      } catch (err) {
        logger.error('Error in billing reconciliation', err);
      }
    });
  }

  /**
   * Get service statistics
   */
  getStats() {
    const uptime = Date.now() - this.metrics.startTime;

    return {
      service: 'billing-service',
      running: this.running,
      uptime_ms: uptime,
      records_created: this.metrics.recordsCreated,
      invoices_generated: this.metrics.invoicesGenerated,
      total_revenue: this.metrics.totalRevenue.toFixed(2),
      currency: config.billing.currency,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Graceful shutdown
   */
  async shutdown() {
    logger.info('Billing Service shutting down...');

    this.running = false;

    await this.kafkaManager.close();
    await cacheManager.close();
    await dbPool.close();

    logger.info('Billing Service shutdown complete');
  }
}

module.exports = { BillingService };

// Start service if run directly
if (require.main === module) {
  (async () => {
    try {
      const service = new BillingService();
      await service.initialize();
      await service.startProcessing();

      logger.info('Billing Service running...');

      process.on('SIGTERM', async () => {
        await service.shutdown();
        process.exit(0);
      });

      process.on('SIGINT', async () => {
        await service.shutdown();
        process.exit(0);
      });
    } catch (err) {
      logger.fatal('Fatal error', err);
      process.exit(1);
    }
  })();
}
