/**
 * JWT 认证中间件
 */
const jwt = require('jsonwebtoken');
const { logger } = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'scf-admin-secret-key-2024';

/**
 * 认证中间件
 */
async function authMiddleware(request) {
  const authHeader = request.headers.authorization || request.headers.Authorization;
  
  if (!authHeader) {
    return { success: false, message: '未提供认证令牌' };
  }

  const token = authHeader.startsWith('Bearer ') 
    ? authHeader.slice(7) 
    : authHeader;

  if (!token) {
    return { success: false, message: '令牌格式错误' };
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    return { 
      success: true, 
      user: {
        id: decoded.id,
        username: decoded.username,
        nickname: decoded.nickname
      }
    };
  } catch (error) {
    logger.warn('Token verification failed:', { error: error.message });
    
    if (error.name === 'TokenExpiredError') {
      return { success: false, message: '令牌已过期，请重新登录' };
    }
    
    return { success: false, message: '无效的认证令牌' };
  }
}

/**
 * 生成 JWT Token
 */
function generateToken(user) {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username,
      nickname: user.nickname
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

module.exports = { authMiddleware, generateToken, JWT_SECRET };
