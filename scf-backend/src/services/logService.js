/**
 * 操作日志服务层
 */
const { query } = require('../config/database');

const logService = {
  /**
   * 创建操作日志
   */
  async create({ userId, module, action, description, ip, userAgent }) {
    const sql = `
      INSERT INTO operation_log (user_id, module, action, description, ip, user_agent, created_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    await query(sql, [userId, module, action, description, ip, userAgent]);
  },

  /**
   * 获取操作日志列表
   */
  async findAll({ page, pageSize, module, action, startDate, endDate }) {
    let sql = `
      SELECT ol.*, u.username 
      FROM operation_log ol 
      LEFT JOIN user u ON ol.user_id = u.id 
      WHERE 1=1
    `;
    let countSql = 'SELECT COUNT(*) as total FROM operation_log WHERE 1=1';
    const params = [];
    const countParams = [];

    if (module) {
      sql += ' AND ol.module = ?';
      countSql += ' AND module = ?';
      params.push(module);
      countParams.push(module);
    }

    if (action) {
      sql += ' AND ol.action = ?';
      countSql += ' AND action = ?';
      params.push(action);
      countParams.push(action);
    }

    if (startDate) {
      sql += ' AND ol.created_at >= ?';
      countSql += ' AND created_at >= ?';
      params.push(startDate);
      countParams.push(startDate);
    }

    if (endDate) {
      sql += ' AND ol.created_at <= ?';
      countSql += ' AND created_at <= ?';
      params.push(endDate + ' 23:59:59');
      countParams.push(endDate + ' 23:59:59');
    }

    // LIMIT 和 OFFSET 不能使用参数化查询，需要直接拼接（已确保为数字类型）
    const limit = parseInt(pageSize) || 10;
    const offset = parseInt((page - 1) * pageSize) || 0;
    sql += ` ORDER BY ol.created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const [list, countResult] = await Promise.all([
      query(sql, params),
      query(countSql, countParams)
    ]);

    return {
      list,
      total: countResult[0].total
    };
  },

  /**
   * 导出日志
   */
  async exportLogs({ startDate, endDate, module, action }) {
    let sql = `
      SELECT ol.*, u.username 
      FROM operation_log ol 
      LEFT JOIN user u ON ol.user_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    if (module) {
      sql += ' AND ol.module = ?';
      params.push(module);
    }

    if (action) {
      sql += ' AND ol.action = ?';
      params.push(action);
    }

    if (startDate) {
      sql += ' AND ol.created_at >= ?';
      params.push(startDate);
    }

    if (endDate) {
      sql += ' AND ol.created_at <= ?';
      params.push(endDate + ' 23:59:59');
    }

    sql += ' ORDER BY ol.created_at DESC LIMIT 10000';

    return await query(sql, params);
  },

  /**
   * 获取最近日志
   */
  async getRecent(limit = 10) {
    // LIMIT 不能使用参数化查询，需要直接拼接（已确保为数字类型）
    const limitValue = parseInt(limit) || 10;
    const sql = `
      SELECT ol.*, u.username 
      FROM operation_log ol 
      LEFT JOIN user u ON ol.user_id = u.id 
      ORDER BY ol.created_at DESC 
      LIMIT ${limitValue}
    `;
    return await query(sql);
  },

  /**
   * 获取今日日志数量
   */
  async getTodayCount() {
    const sql = 'SELECT COUNT(*) as total FROM operation_log WHERE DATE(created_at) = CURDATE()';
    const result = await query(sql);
    return result[0].total;
  }
};

module.exports = logService;
