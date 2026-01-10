/**
 * PROJECT CATALYST v4.0 - Database Module
 * JavaScript/Node.js Implementation
 * 
 * PostgreSQL connection pool and query utilities
 */

const { Pool } = require('pg');
const config = require('./config');
const { Logger } = require('./logger');

const logger = new Logger('database');

/**
 * Database Connection Pool
 */
class DatabasePool {
  constructor() {
    this.pool = null;
    this.isConnected = false;
    this.queryCount = 0;
    this.errorCount = 0;
  }

  /**
   * Initialize database connection pool
   */
  async initialize() {
    try {
      logger.info('Initializing database connection pool', {
        host: config.database.host,
        port: config.database.port,
        database: config.database.database,
        maxConnections: config.database.max,
      });

      this.pool = new Pool({
        host: config.database.host,
        port: config.database.port,
        database: config.database.database,
        user: config.database.user,
        password: config.database.password,
        max: config.database.max,
        min: config.database.min,
        idleTimeoutMillis: config.database.idleTimeoutMillis,
        connectionTimeoutMillis: config.database.connectionTimeoutMillis,
        statementTimeout: config.database.statement_timeout,
        ssl: config.database.ssl,
      });

      // Connection event handlers
      this.pool.on('connect', () => {
        logger.debug('Database connection established');
      });

      this.pool.on('error', (err) => {
        logger.error('Unexpected database error', err, {
          code: err.code,
          severity: err.severity,
        });
        this.errorCount++;
      });

      this.pool.on('remove', () => {
        logger.debug('Database connection removed');
      });

      // Test connection
      const testResult = await this.pool.query('SELECT NOW() as timestamp');
      this.isConnected = true;

      logger.info('Database connection pool initialized successfully', {
        timestamp: testResult.rows[0].timestamp,
      });

      return true;
    } catch (err) {
      logger.error('Failed to initialize database', err);
      throw err;
    }
  }

  /**
   * Execute query
   */
  async query(sql, values = []) {
    const startTime = Date.now();

    try {
      const result = await this.pool.query(sql, values);
      const duration = Date.now() - startTime;

      this.queryCount++;

      if (duration > 1000) {
        logger.warn('Slow query detected', null, {
          sql: sql.substring(0, 200),
          duration: `${duration}ms`,
          rows: result.rows.length,
        });
      } else {
        logger.debug('Query executed', {
          duration: `${duration}ms`,
          rows: result.rows.length,
        });
      }

      return result;
    } catch (err) {
      this.errorCount++;
      logger.error('Database query failed', err, {
        sql: sql.substring(0, 200),
        values: values.length,
      });
      throw err;
    }
  }

  /**
   * Execute transaction
   */
  async transaction(callback) {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');
      logger.debug('Transaction started');

      const result = await callback(client);

      await client.query('COMMIT');
      logger.debug('Transaction committed');

      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      logger.error('Transaction rolled back', err);
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Get pool statistics
   */
  getStats() {
    return {
      totalConnections: this.pool.totalCount,
      idleConnections: this.pool.idleCount,
      waitingRequests: this.pool.waitingCount,
      queryCount: this.queryCount,
      errorCount: this.errorCount,
    };
  }

  /**
   * Close all connections
   */
  async close() {
    try {
      await this.pool.end();
      this.isConnected = false;
      logger.info('Database connection pool closed');
    } catch (err) {
      logger.error('Error closing database pool', err);
      throw err;
    }
  }
}

/**
 * Database Query Builder
 */
class QueryBuilder {
  constructor() {
    this.select = [];
    this.from = '';
    this.joins = [];
    this.where = [];
    this.groupBy = [];
    this.orderBy = [];
    this.limit = null;
    this.offset = null;
    this.values = [];
  }

  /**
   * SELECT clause
   */
  selectColumns(...columns) {
    this.select = columns;
    return this;
  }

  /**
   * FROM clause
   */
  fromTable(table) {
    this.from = table;
    return this;
  }

  /**
   * JOIN clause
   */
  join(table, condition) {
    this.joins.push({ type: 'INNER', table, condition });
    return this;
  }

  /**
   * LEFT JOIN clause
   */
  leftJoin(table, condition) {
    this.joins.push({ type: 'LEFT', table, condition });
    return this;
  }

  /**
   * WHERE clause
   */
  where(condition, value = null) {
    this.where.push({ condition, value });
    if (value !== null) this.values.push(value);
    return this;
  }

  /**
   * GROUP BY clause
   */
  groupByColumns(...columns) {
    this.groupBy = columns;
    return this;
  }

  /**
   * ORDER BY clause
   */
  orderByColumn(column, direction = 'ASC') {
    this.orderBy.push({ column, direction });
    return this;
  }

  /**
   * LIMIT clause
   */
  limitRows(limit) {
    this.limit = limit;
    return this;
  }

  /**
   * OFFSET clause
   */
  offsetRows(offset) {
    this.offset = offset;
    return this;
  }

  /**
   * Build SQL query
   */
  build() {
    let sql = '';

    // SELECT
    sql += `SELECT ${this.select.join(', ')} `;

    // FROM
    sql += `FROM ${this.from} `;

    // JOIN
    this.joins.forEach(join => {
      sql += `${join.type} JOIN ${join.table} ON ${join.condition} `;
    });

    // WHERE
    if (this.where.length > 0) {
      sql += `WHERE ${this.where.map(w => w.condition).join(' AND ')} `;
    }

    // GROUP BY
    if (this.groupBy.length > 0) {
      sql += `GROUP BY ${this.groupBy.join(', ')} `;
    }

    // ORDER BY
    if (this.orderBy.length > 0) {
      sql += `ORDER BY ${this.orderBy.map(o => `${o.column} ${o.direction}`).join(', ')} `;
    }

    // LIMIT
    if (this.limit) {
      sql += `LIMIT ${this.limit} `;
    }

    // OFFSET
    if (this.offset) {
      sql += `OFFSET ${this.offset}`;
    }

    return sql.trim();
  }

  /**
   * Get values for parameterized query
   */
  getValues() {
    return this.values;
  }
}

/**
 * Repository Base Class
 */
class Repository {
  constructor(tableName, dbPool) {
    this.tableName = tableName;
    this.dbPool = dbPool;
  }

  /**
   * Find by ID
   */
  async findById(id) {
    const result = await this.dbPool.query(
      `SELECT * FROM ${this.tableName} WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  /**
   * Find all
   */
  async findAll(limit = 100, offset = 0) {
    const result = await this.dbPool.query(
      `SELECT * FROM ${this.tableName} LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }

  /**
   * Find by column
   */
  async findBy(column, value) {
    const result = await this.dbPool.query(
      `SELECT * FROM ${this.tableName} WHERE ${column} = $1`,
      [value]
    );
    return result.rows;
  }

  /**
   * Create
   */
  async create(data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

    const result = await this.dbPool.query(
      `INSERT INTO ${this.tableName} (${columns.join(', ')}) 
       VALUES (${placeholders}) 
       RETURNING *`,
      values
    );
    return result.rows[0];
  }

  /**
   * Update
   */
  async update(id, data) {
    const updates = Object.keys(data)
      .map((key, i) => `${key} = $${i + 1}`)
      .join(', ');
    const values = [...Object.values(data), id];

    const result = await this.dbPool.query(
      `UPDATE ${this.tableName} 
       SET ${updates} 
       WHERE id = $${values.length} 
       RETURNING *`,
      values
    );
    return result.rows[0];
  }

  /**
   * Delete
   */
  async delete(id) {
    await this.dbPool.query(
      `DELETE FROM ${this.tableName} WHERE id = $1`,
      [id]
    );
    return true;
  }

  /**
   * Count
   */
  async count() {
    const result = await this.dbPool.query(
      `SELECT COUNT(*) as count FROM ${this.tableName}`
    );
    return parseInt(result.rows[0].count);
  }
}

// Create singleton instance
const dbPool = new DatabasePool();

module.exports = {
  DatabasePool,
  QueryBuilder,
  Repository,
  dbPool,
};
