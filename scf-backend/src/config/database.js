/**
 * 数据库配置和连接池
 * 支持真实数据库和模拟数据库两种模式
 */
const mysql = require('mysql2/promise');
const { logger } = require('../utils/logger');

// 是否使用模拟数据库
const USE_MOCK_DB = process.env.USE_MOCK_DB === 'true' || process.env.NODE_ENV === 'development';

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root123',
  database: process.env.DB_NAME || 'scf_admin',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// 连接池实例
let pool = null;
let useMockDb = USE_MOCK_DB;
let mockDb = null;

/**
 * 获取模拟数据库
 */
function getMockDb() {
  if (!mockDb) {
    mockDb = require('./mock-database');
    logger.info('Using mock database for development');
  }
  return mockDb;
}

/**
 * 获取数据库连接池
 */
function getPool() {
  if (useMockDb) {
    return getMockDb().getPool();
  }
  
  if (!pool) {
    try {
      pool = mysql.createPool(dbConfig);
      logger.info('Database connection pool created');
    } catch (error) {
      logger.warn('Failed to create database pool, falling back to mock database');
      useMockDb = true;
      return getMockDb().getPool();
    }
  }
  return pool;
}

/**
 * 执行 SQL 查询
 */
async function query(sql, params = []) {
  if (useMockDb) {
    return getMockDb().query(sql, params);
  }
  
  try {
    const connection = await getPool().getConnection();
    try {
      // 确保使用正确的字符集
      await connection.execute('SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci');
      const [rows] = await connection.execute(sql, params);
      return rows;
    } finally {
      connection.release();
    }
  } catch (error) {
    // 如果数据库连接失败，切换到模拟数据库
    if (error.code === 'ECONNREFUSED' || error.code === 'ER_ACCESS_DENIED_ERROR') {
      logger.warn('Database connection failed, switching to mock database');
      useMockDb = true;
      return getMockDb().query(sql, params);
    }
    throw error;
  }
}

/**
 * 执行事务
 */
async function transaction(callback) {
  if (useMockDb) {
    return getMockDb().transaction(callback);
  }
  
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { getPool, query, transaction };
