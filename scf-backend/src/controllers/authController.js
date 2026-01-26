/**
 * 认证控制器
 */
const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/auth');
const { responseHelper } = require('../utils/response');
const { validator } = require('../utils/validator');
const { logger } = require('../utils/logger');
const { ensureUTF8, fixEncoding } = require('../utils/encoding');
const userService = require('../services/userService');
const logService = require('../services/logService');

const authController = {
  /**
   * 用户登录
   */
  async login(request) {
    const { username, password } = request.body;
    
    // 参数校验
    validator.required(username, '用户名');
    validator.required(password, '密码');
    validator.length(username, 2, 50, '用户名');
    validator.length(password, 6, 50, '密码');

    // 查询用户
    const user = await userService.findByUsername(username);
    
    if (!user) {
      logger.warn('Login failed: user not found', { username });
      return responseHelper.error('用户名或密码错误', 401);
    }

    // 调试日志
    logger.debug('User found', { 
      username: user.username, 
      hasPassword: !!user.password,
      passwordLength: user.password ? user.password.length : 0
    });

    // 验证密码
    if (!user.password) {
      logger.error('User password is missing', { username });
      return responseHelper.error('用户名或密码错误', 401);
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    logger.debug('Password comparison result', { isValidPassword, username });
    
    if (!isValidPassword) {
      logger.warn('Login failed: invalid password', { username });
      return responseHelper.error('用户名或密码错误', 401);
    }

    // 检查用户状态
    if (user.status !== 1) {
      logger.warn('Login failed: user disabled', { username });
      return responseHelper.error('账号已被禁用', 403);
    }

    // 生成 Token
    const token = generateToken(user);

    // 记录登录日志
    await logService.create({
      userId: user.id,
      module: '认证管理',
      action: 'LOGIN',
      description: `用户 ${username} 登录成功`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('User logged in successfully', { userId: user.id, username });

    // 确保用户信息中的字符串是正确的 UTF-8 编码
    let nickname = user.nickname || user.username || '';
    
    // 修复可能的编码错误
    nickname = fixEncoding(String(nickname));
    nickname = ensureUTF8(nickname);
    
    const userInfo = {
      id: user.id,
      username: ensureUTF8(String(user.username || '')),
      nickname: nickname,
      email: user.email ? ensureUTF8(String(user.email)) : null,
      avatar: user.avatar ? ensureUTF8(String(user.avatar)) : null
    };

    return responseHelper.success({
      token,
      user: userInfo
    }, '登录成功');
  },

  /**
   * 用户登出
   */
  async logout(request) {
    // 如果有用户信息，记录登出日志
    if (request.user) {
      await logService.create({
        userId: request.user.id,
        module: '认证管理',
        action: 'LOGOUT',
        description: `用户 ${request.user.username} 登出`,
        ip: request.ip,
        userAgent: request.userAgent
      });
    }
    
    return responseHelper.success(null, '登出成功');
  },

  /**
   * 获取当前用户信息
   */
  async getUserInfo(request) {
    const user = await userService.findById(request.user.id);
    
    if (!user) {
      return responseHelper.error('用户不存在', 404);
    }

    // 确保用户信息中的字符串是正确的 UTF-8 编码
    let nickname = user.nickname || user.username || '';
    nickname = fixEncoding(String(nickname));
    nickname = ensureUTF8(nickname);
    
    const userInfo = {
      id: user.id,
      username: ensureUTF8(String(user.username || '')),
      nickname: nickname,
      email: user.email ? ensureUTF8(String(user.email)) : null,
      avatar: user.avatar ? ensureUTF8(String(user.avatar)) : null,
      status: user.status,
      createdAt: user.created_at
    };

    return responseHelper.success(userInfo);
  }
};

module.exports = authController;
