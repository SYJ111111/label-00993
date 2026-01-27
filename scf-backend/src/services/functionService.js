/**
 * 云函数服务层
 */
const { query } = require('../config/database');

const functionService = {
  /**
   * 根据名称查找云函数
   */
  async findByName(name) {
    const sql = 'SELECT * FROM cloud_function WHERE name = ? LIMIT 1';
    const rows = await query(sql, [name]);
    return rows[0] || null;
  },

  /**
   * 根据ID查找云函数
   */
  async findById(id) {
    const sql = `
      SELECT cf.*, u.username as creator_name 
      FROM cloud_function cf 
      LEFT JOIN user u ON cf.created_by = u.id 
      WHERE cf.id = ? LIMIT 1
    `;
    const rows = await query(sql, [id]);
    return rows[0] || null;
  },

  /**
   * 获取云函数列表
   */
  async findAll({ page, pageSize, name, runtime, status }) {
    let sql = `
      SELECT cf.*, u.username as creator_name 
      FROM cloud_function cf 
      LEFT JOIN user u ON cf.created_by = u.id 
      WHERE 1=1
    `;
    let countSql = 'SELECT COUNT(*) as total FROM cloud_function WHERE 1=1';
    const params = [];
    const countParams = [];

    if (name) {
      sql += ' AND cf.name LIKE ?';
      countSql += ' AND name LIKE ?';
      params.push(`%${name}%`);
      countParams.push(`%${name}%`);
    }

    if (runtime) {
      sql += ' AND cf.runtime = ?';
      countSql += ' AND runtime = ?';
      params.push(runtime);
      countParams.push(runtime);
    }

    if (status) {
      sql += ' AND cf.status = ?';
      countSql += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    // LIMIT 和 OFFSET 不能使用参数化查询，需要直接拼接（已确保为数字类型）
    const limit = parseInt(pageSize) || 10;
    const offset = parseInt((page - 1) * pageSize) || 0;
    sql += ` ORDER BY cf.created_at DESC LIMIT ${limit} OFFSET ${offset}`;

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
   * 创建云函数记录
   */
  async create({ name, description, runtime, handler, region, timeout, memorySize, status, createdBy }) {
    const sql = `
      INSERT INTO cloud_function (name, description, runtime, handler, region, timeout, memory_size, status, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;
    const result = await query(sql, [name, description, runtime, handler, region, timeout, memorySize, status, createdBy]);
    return result.insertId;
  },

  /**
   * 更新云函数记录
   */
  async update(id, data) {
    const fields = [];
    const params = [];

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        params.push(value);
      }
    });

    if (fields.length === 0) return;

    fields.push('updated_at = NOW()');
    params.push(id);

    const sql = `UPDATE cloud_function SET ${fields.join(', ')} WHERE id = ?`;
    await query(sql, params);
  },

  /**
   * 删除云函数记录
   */
  async remove(id) {
    // 先删除调用日志
    await query('DELETE FROM function_invoke_log WHERE function_id = ?', [id]);
    // 再删除函数记录
    await query('DELETE FROM cloud_function WHERE id = ?', [id]);
  },

  /**
   * 统计云函数数量
   */
  async count() {
    const sql = 'SELECT COUNT(*) as total FROM cloud_function';
    const result = await query(sql);
    return result[0].total;
  },

  /**
   * 创建调用日志
   */
  async createInvokeLog({ functionId, requestId, duration, memUsage, status, invokedBy }) {
    const sql = `
      INSERT INTO function_invoke_log (function_id, request_id, duration, mem_usage, status, invoked_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    await query(sql, [functionId, requestId, duration, memUsage, status, invokedBy]);
  },

  /**
   * 获取调用日志
   */
  async getInvokeLogs({ functionId, page, pageSize }) {
    // LIMIT 和 OFFSET 不能使用参数化查询，需要直接拼接（已确保为数字类型）
    const limit = parseInt(pageSize) || 10;
    const offset = parseInt((page - 1) * pageSize) || 0;
    const sql = `
      SELECT fil.*, u.username as invoked_by_name 
      FROM function_invoke_log fil 
      LEFT JOIN user u ON fil.invoked_by = u.id 
      WHERE fil.function_id = ? 
      ORDER BY fil.created_at DESC 
      LIMIT ${limit} OFFSET ${offset}
    `;
    const countSql = 'SELECT COUNT(*) as total FROM function_invoke_log WHERE function_id = ?';

    const [list, countResult] = await Promise.all([
      query(sql, [functionId]),
      query(countSql, [functionId])
    ]);

    return {
      list,
      total: countResult[0].total
    };
  },

  /**
   * 获取今日调用次数
   */
  async getTodayInvokeCount() {
    const sql = 'SELECT COUNT(*) as total FROM function_invoke_log WHERE DATE(created_at) = CURDATE()';
    const result = await query(sql);
    return result[0].total;
  }
};

module.exports = functionService;
