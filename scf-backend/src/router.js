/**
 * API 路由分发器
 */
const authController = require('./controllers/authController');
const userController = require('./controllers/userController');
const functionController = require('./controllers/functionController');
const logController = require('./controllers/logController');
const dashboardController = require('./controllers/dashboardController');
const { authMiddleware } = require('./middleware/auth');
const { responseHelper } = require('./utils/response');

// 路由配置表
const routes = [
  // 认证相关 - 无需登录
  { method: 'POST', path: '/api/auth/login', handler: authController.login, auth: false },
  { method: 'POST', path: '/api/auth/logout', handler: authController.logout, auth: false },
  { method: 'GET', path: '/api/auth/info', handler: authController.getUserInfo, auth: true },

  // 仪表盘
  { method: 'GET', path: '/api/dashboard/stats', handler: dashboardController.getStats, auth: true },
  { method: 'GET', path: '/api/dashboard/recent-logs', handler: dashboardController.getRecentLogs, auth: true },

  // 用户管理
  { method: 'GET', path: '/api/users', handler: userController.list, auth: true },
  { method: 'GET', path: '/api/users/:id', handler: userController.getById, auth: true },
  { method: 'POST', path: '/api/users', handler: userController.create, auth: true },
  { method: 'PUT', path: '/api/users/:id', handler: userController.update, auth: true },
  { method: 'DELETE', path: '/api/users/:id', handler: userController.remove, auth: true },

  // 云函数管理
  { method: 'GET', path: '/api/functions', handler: functionController.list, auth: true },
  { method: 'GET', path: '/api/functions/:id', handler: functionController.getById, auth: true },
  { method: 'POST', path: '/api/functions', handler: functionController.create, auth: true },
  { method: 'PUT', path: '/api/functions/:id', handler: functionController.update, auth: true },
  { method: 'DELETE', path: '/api/functions/:id', handler: functionController.remove, auth: true },
  { method: 'POST', path: '/api/functions/:id/invoke', handler: functionController.invoke, auth: true },
  { method: 'GET', path: '/api/functions/:id/logs', handler: functionController.getLogs, auth: true },

  // 操作日志
  { method: 'GET', path: '/api/logs', handler: logController.list, auth: true },
  { method: 'GET', path: '/api/logs/export', handler: logController.exportLogs, auth: true }
];

/**
 * 路由匹配器
 */
function matchRoute(method, path) {
  for (const route of routes) {
    if (route.method !== method) continue;

    // 将路由模式转换为正则
    const pattern = route.path.replace(/:([^/]+)/g, '([^/]+)');
    const regex = new RegExp(`^${pattern}$`);
    const match = path.match(regex);

    if (match) {
      // 提取路径参数
      const paramNames = (route.path.match(/:([^/]+)/g) || []).map(p => p.slice(1));
      const params = {};
      paramNames.forEach((name, index) => {
        params[name] = match[index + 1];
      });

      return { route, params };
    }
  }
  return null;
}

/**
 * 主路由处理函数
 */
async function router(request) {
  const { method, path } = request;
  
  // 匹配路由
  const matched = matchRoute(method, path);
  
  if (!matched) {
    return {
      statusCode: 404,
      body: responseHelper.error('接口不存在', 404)
    };
  }

  const { route, params } = matched;
  request.params = params;

  // 认证检查
  if (route.auth) {
    const authResult = await authMiddleware(request);
    if (!authResult.success) {
      return {
        statusCode: 401,
        body: responseHelper.error(authResult.message, 401)
      };
    }
    request.user = authResult.user;
  }

  // 执行处理器
  try {
    const result = await route.handler(request);
    // 根据业务错误码设置对应的 HTTP 状态码
    const statusCode = result.code !== undefined && result.code !== 0 
      ? (result.code >= 400 && result.code < 600 ? result.code : 200)
      : 200;
    return {
      statusCode,
      body: result
    };
  } catch (error) {
    if (error.statusCode) {
      return {
        statusCode: error.statusCode,
        body: responseHelper.error(error.message, error.statusCode)
      };
    }
    throw error;
  }
}

module.exports = { router };
