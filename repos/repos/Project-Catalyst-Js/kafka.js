/**
 * PROJECT CATALYST v4.0 - Kafka Module
 * JavaScript/Node.js Implementation
 * 
 * Apache Kafka producer and consumer utilities
 */

const { Kafka } = require('kafkajs');
const config = require('./config');
const { Logger } = require('./logger');

const logger = new Logger('kafka');

/**
 * Kafka Manager
 */
class KafkaManager {
  constructor() {
    this.kafka = null;
    this.producer = null;
    this.consumers = {};
    this.isConnected = false;
    this.messagesSent = 0;
    this.messagesReceived = 0;
  }

  /**
   * Initialize Kafka
   */
  async initialize() {
    try {
      logger.info('Initializing Kafka', {
        brokers: config.kafka.brokers,
        clientId: config.kafka.clientId,
      });

      this.kafka = new Kafka({
        clientId: config.kafka.clientId,
        brokers: config.kafka.brokers,
        connectionTimeout: config.kafka.connectionTimeout,
        requestTimeout: config.kafka.requestTimeout,
        ssl: config.kafka.ssl,
        sasl: config.kafka.sasl,
        retry: {
          initialRetryTime: 100,
          retries: 8,
          maxRetryTime: 30000,
          multiplier: 2,
          randomizationFactor: 0.2,
        },
      });

      // Create producer
      this.producer = this.kafka.producer({
        transactionTimeout: 30000,
        compression: 1, // gzip
      });

      this.producer.on('producer.connect', () => {
        logger.info('Kafka producer connected');
      });

      this.producer.on('producer.disconnect', () => {
        logger.warn('Kafka producer disconnected');
      });

      this.producer.on('producer.network.request', ({ payload }) => {
        logger.debug('Producer network request', { payload });
      });

      this.producer.on('producer.network.request_timeout', (payload) => {
        logger.warn('Producer request timeout', { payload });
      });

      await this.producer.connect();
      this.isConnected = true;

      logger.info('Kafka initialized successfully');

      return true;
    } catch (err) {
      logger.error('Failed to initialize Kafka', err);
      throw err;
    }
  }

  /**
   * Send message to topic
   */
  async sendMessage(topic, messages) {
    try {
      await this.producer.send({
        topic,
        messages: Array.isArray(messages) ? messages : [messages],
        timeout: config.kafka.requestTimeout,
        compression: 1,
      });

      this.messagesSent += Array.isArray(messages) ? messages.length : 1;

      logger.debug('Message sent to Kafka', {
        topic,
        count: Array.isArray(messages) ? messages.length : 1,
      });

      return true;
    } catch (err) {
      logger.error('Failed to send Kafka message', err, { topic });
      throw err;
    }
  }

  /**
   * Send message with transaction
   */
  async sendMessageWithTransaction(topic, messages, timeout = 30000) {
    const transaction = await this.producer.transaction();

    try {
      await transaction.send({
        topic,
        messages: Array.isArray(messages) ? messages : [messages],
      });

      await transaction.commit({ timeout });

      this.messagesSent += Array.isArray(messages) ? messages.length : 1;

      logger.debug('Transactional message sent', {
        topic,
        count: Array.isArray(messages) ? messages.length : 1,
      });

      return true;
    } catch (err) {
      await transaction.abort();
      logger.error('Transaction failed', err, { topic });
      throw err;
    }
  }

  /**
   * Create consumer
   */
  async createConsumer(groupId, topics, onMessage) {
    try {
      logger.info('Creating consumer', { groupId, topics });

      const consumer = this.kafka.consumer({
        groupId,
        sessionTimeout: 30000,
        heartbeatInterval: 3000,
        rebalanceTimeout: 60000,
      });

      consumer.on('consumer.crash', (payload) => {
        logger.error('Consumer crashed', null, payload);
      });

      consumer.on('consumer.connect', () => {
        logger.info('Consumer connected', { groupId });
      });

      consumer.on('consumer.disconnect', () => {
        logger.info('Consumer disconnected', { groupId });
      });

      consumer.on('consumer.network.request', ({ payload }) => {
        logger.debug('Consumer network request', { groupId });
      });

      consumer.on('consumer.network.request_timeout', (payload) => {
        logger.warn('Consumer request timeout', { groupId });
      });

      await consumer.connect();

      const topicsArray = Array.isArray(topics) ? topics : [topics];
      await consumer.subscribe({ topics: topicsArray, fromBeginning: false });

      await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          try {
            this.messagesReceived++;

            const value = message.value.toString();
            const key = message.key ? message.key.toString() : null;

            logger.debug('Message received from Kafka', {
              topic,
              partition,
              offset: message.offset,
              key,
            });

            if (onMessage) {
              await onMessage({
                topic,
                partition,
                offset: message.offset,
                timestamp: message.timestamp,
                key,
                value: JSON.parse(value),
                headers: message.headers,
              });
            }
          } catch (err) {
            logger.error('Error processing Kafka message', err, {
              topic,
              partition,
            });
          }
        },
      });

      this.consumers[groupId] = consumer;

      return consumer;
    } catch (err) {
      logger.error('Failed to create consumer', err, { groupId, topics });
      throw err;
    }
  }

  /**
   * Get consumer
   */
  getConsumer(groupId) {
    return this.consumers[groupId] || null;
  }

  /**
   * Disconnect consumer
   */
  async disconnectConsumer(groupId) {
    try {
      const consumer = this.consumers[groupId];

      if (consumer) {
        await consumer.disconnect();
        delete this.consumers[groupId];
        logger.info('Consumer disconnected', { groupId });
      }
    } catch (err) {
      logger.error('Error disconnecting consumer', err, { groupId });
    }
  }

  /**
   * Get Kafka statistics
   */
  getStats() {
    return {
      isConnected: this.isConnected,
      messagesSent: this.messagesSent,
      messagesReceived: this.messagesReceived,
      activeConsumers: Object.keys(this.consumers).length,
    };
  }

  /**
   * Close all connections
   */
  async close() {
    try {
      // Disconnect all consumers
      for (const [groupId, consumer] of Object.entries(this.consumers)) {
        await consumer.disconnect();
      }

      // Disconnect producer
      if (this.producer) {
        await this.producer.disconnect();
      }

      this.isConnected = false;
      logger.info('Kafka closed');
    } catch (err) {
      logger.error('Error closing Kafka', err);
      throw err;
    }
  }
}

module.exports = {
  KafkaManager,
};
