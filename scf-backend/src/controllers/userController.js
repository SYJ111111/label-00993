/**
 * 用户管理控制器
 */
const bcrypt = require('bcryptjs');
const { responseHelper } = require('../utils/response');
const { validator } = require('../utils/validator');
const { logger } = require('../utils/logger');
const { ensureUTF8, fixEncoding } = require('../utils/encoding');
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

    // 处理编码问题，确保昵称等字段使用正确的 UTF-8 编码
    const processedList = result.list.map(user => {
      const processedUser = { ...user };
      
      // 处理昵称编码 - 优先尝试修复双重编码
      if (processedUser.nickname) {
        let nickname = String(processedUser.nickname);
        
        // 如果昵称不包含中文字符，尝试修复
        if (!/[\u4e00-\u9fa5]/.test(nickname)) {
          // 尝试双重解码
          try {
            // 方法1: 将字符串的每个字符作为 Latin-1 字节，转换为 UTF-8
            const bytes = [];
            for (let i = 0; i < nickname.length; i++) {
              bytes.push(nickname.charCodeAt(i));
            }
            const buffer1 = Buffer.from(bytes);
            const decoded1 = buffer1.toString('utf8');
            
            // 如果第一次解码成功
            if (/[\u4e00-\u9fa5]/.test(decoded1)) {
              nickname = decoded1;
            } else {
              // 尝试第二次解码
              const bytes2 = [];
              for (let i = 0; i < decoded1.length; i++) {
                bytes2.push(decoded1.charCodeAt(i));
              }
              const buffer2 = Buffer.from(bytes2);
              const decoded2 = buffer2.toString('utf8');
              if (/[\u4e00-\u9fa5]/.test(decoded2)) {
                nickname = decoded2;
              }
            }
          } catch (e) {
            // 解码失败，使用原来的修复函数
            nickname = fixEncoding(nickname);
          }
        }
        
        nickname = ensureUTF8(nickname);
        processedUser.nickname = nickname;
      }
      
      // 处理用户名编码
      if (processedUser.username) {
        processedUser.username = ensureUTF8(String(processedUser.username));
      }
      
      // 处理邮箱编码
      if (processedUser.email) {
        processedUser.email = ensureUTF8(String(processedUser.email));
      }
      
      // 移除敏感信息
      delete processedUser.password;
      
      return processedUser;
    });

    return responseHelper.page(processedList, result.total, pageNum, size);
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

    // 处理编码问题，确保昵称等字段使用正确的 UTF-8 编码
    let nickname = user.nickname || '';
    
    // 如果昵称不包含中文字符，尝试修复双重编码
    if (nickname && !/[\u4e00-\u9fa5]/.test(nickname)) {
      try {
        // 尝试双重解码
        const bytes = [];
        for (let i = 0; i < nickname.length; i++) {
          bytes.push(nickname.charCodeAt(i));
        }
        const buffer1 = Buffer.from(bytes);
        const decoded1 = buffer1.toString('utf8');
        
        if (/[\u4e00-\u9fa5]/.test(decoded1)) {
          nickname = decoded1;
        } else {
          // 尝试第二次解码
          const bytes2 = [];
          for (let i = 0; i < decoded1.length; i++) {
            bytes2.push(decoded1.charCodeAt(i));
          }
          const buffer2 = Buffer.from(bytes2);
          const decoded2 = buffer2.toString('utf8');
          if (/[\u4e00-\u9fa5]/.test(decoded2)) {
            nickname = decoded2;
          } else {
            nickname = fixEncoding(String(nickname));
          }
        }
      } catch (e) {
        nickname = fixEncoding(String(nickname));
      }
    } else {
      nickname = fixEncoding(String(nickname));
    }
    
    nickname = ensureUTF8(nickname);
    
    const userInfo = {
      id: user.id,
      username: ensureUTF8(String(user.username || '')),
      nickname: nickname,
      email: user.email ? ensureUTF8(String(user.email)) : null,
      avatar: user.avatar ? ensureUTF8(String(user.avatar)) : null,
      status: user.status,
      created_at: user.created_at,
      updated_at: user.updated_at
    };
    
    return responseHelper.success(userInfo);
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
