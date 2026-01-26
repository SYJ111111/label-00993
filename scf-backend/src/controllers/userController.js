/**
 * 用户管理控制器
 */
const bcrypt = require('bcryptjs');
const { responseHelper } = require('../utils/response');
const { validator } = require('../utils/validator');
const { logger } = require('../utils/logger');
const userService = require('../services/userService');
const logService = require('../services/logService');

const userController = {
  /**
   * 获取用户列表
   */
  async list(request) {
    const { page = 1, pageSize = 10, username, status } = request.query;
    
    const pageNum = validator.number(page, 1, 1000, '页码');
    const size = validator.number(pageSize, 1, 100, '每页条数');

    const result = await userService.findAll({
      page: pageNum,
      pageSize: size,
      username,
      status: status !== undefined ? parseInt(status) : undefined
    });

    return responseHelper.page(result.list, result.total, pageNum, size);
  },

  /**
   * 获取用户详情
   */
  async getById(request) {
    const { id } = request.params;
    const user = await userService.findById(parseInt(id));
    
    if (!user) {
      return responseHelper.error('用户不存在', 404);
    }

    // 移除敏感信息
    delete user.password;
    
    return responseHelper.success(user);
  },

  /**
   * 创建用户
   */
  async create(request) {
    const { username, password, nickname, email, status = 1 } = request.body;
    
    // 参数校验
    validator.required(username, '用户名');
    validator.required(password, '密码');
    validator.length(username, 2, 50, '用户名');
    validator.length(password, 6, 50, '密码');
    
    if (email) {
      validator.email(email);
    }

    // 检查用户名是否已存在
    const existingUser = await userService.findByUsername(username);
    if (existingUser) {
      return responseHelper.error('用户名已存在', 400);
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const userId = await userService.create({
      username,
      password: hashedPassword,
      nickname: nickname || username,
      email,
      status
    });

    // 记录操作日志
    await logService.create({
      userId: request.user.id,
      module: '用户管理',
      action: 'CREATE',
      description: `创建用户: ${username}`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('User created', { createdBy: request.user.id, newUserId: userId });

    return responseHelper.success({ id: userId }, '用户创建成功');
  },

  /**
   * 更新用户
   */
  async update(request) {
    const { id } = request.params;
    const { nickname, email, status, password } = request.body;
    
    const userId = parseInt(id);
    const user = await userService.findById(userId);
    
    if (!user) {
      return responseHelper.error('用户不存在', 404);
    }

    const updateData = {};
    if (nickname !== undefined) updateData.nickname = nickname;
    if (email !== undefined) {
      if (email) validator.email(email);
      updateData.email = email;
    }
    if (status !== undefined) updateData.status = status;
    if (password) {
      validator.length(password, 6, 50, '密码');
      updateData.password = await bcrypt.hash(password, 10);
    }

    await userService.update(userId, updateData);

    // 记录操作日志
    await logService.create({
      userId: request.user.id,
      module: '用户管理',
      action: 'UPDATE',
      description: `更新用户: ${user.username}`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('User updated', { updatedBy: request.user.id, targetUserId: userId });

    return responseHelper.success(null, '用户更新成功');
  },

  /**
   * 删除用户
   */
  async remove(request) {
    const { id } = request.params;
    const userId = parseInt(id);
    
    const user = await userService.findById(userId);
    
    if (!user) {
      return responseHelper.error('用户不存在', 404);
    }

    // 禁止删除自己
    if (userId === request.user.id) {
      return responseHelper.error('不能删除当前登录用户', 400);
    }

    await userService.remove(userId);

    // 记录操作日志
    await logService.create({
      userId: request.user.id,
      module: '用户管理',
      action: 'DELETE',
      description: `删除用户: ${user.username}`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('User deleted', { deletedBy: request.user.id, targetUserId: userId });

    return responseHelper.success(null, '用户删除成功');
  }
};

module.exports = userController;
