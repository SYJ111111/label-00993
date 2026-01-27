/**
 * 用户服务层
 */
const { query } = require('../config/database');

const userService = {
  /**
   * 根据用户名查找用户
   */
  async findByUsername(username) {
    const sql = 'SELECT * FROM user WHERE username = ? LIMIT 1';
    const rows = await query(sql, [username]);
    return rows[0] || null;
  },

  /**
   * 根据ID查找用户
   */
  async findById(id) {
    const sql = 'SELECT * FROM user WHERE id = ? LIMIT 1';
    const rows = await query(sql, [id]);
    return rows[0] || null;
  },

  /**
   * 获取用户列表
   */
  async findAll({ page, pageSize, username, status }) {
    let sql = 'SELECT id, username, nickname, email, avatar, status, created_at, updated_at FROM user WHERE 1=1';
    let countSql = 'SELECT COUNT(*) as total FROM user WHERE 1=1';
    const params = [];
    const countParams = [];

    if (username) {
      sql += ' AND username LIKE ?';
      countSql += ' AND username LIKE ?';
      params.push(`%${username}%`);
      countParams.push(`%${username}%`);
    }

    if (status !== undefined) {
      sql += ' AND status = ?';
      countSql += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    // LIMIT 和 OFFSET 不能使用参数化查询，需要直接拼接（已确保为数字类型）
    const limit = parseInt(pageSize) || 10;
    const offset = parseInt((page - 1) * pageSize) || 0;
    sql += ` ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;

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
   * 创建用户
   */
  async create({ username, password, nickname, email, status }) {
    const sql = `
      INSERT INTO user (username, password, nickname, email, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, NOW(), NOW())
    `;
    const result = await query(sql, [username, password, nickname, email, status]);
    return result.insertId;
  },

  /**
   * 更新用户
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

    const sql = `UPDATE user SET ${fields.join(', ')} WHERE id = ?`;
    await query(sql, params);
  },

  /**
   * 删除用户
   */
  async remove(id) {
    const sql = 'DELETE FROM user WHERE id = ?';
    await query(sql, [id]);
  },

  /**
   * 统计用户数量
   */
  async count() {
    const sql = 'SELECT COUNT(*) as total FROM user';
    const result = await query(sql);
    return result[0].total;
  }
};

module.exports = userService;
