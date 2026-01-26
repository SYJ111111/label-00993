/**
 * 腾讯云函数入口文件
 * 统一处理所有 API 请求路由
 */
const { router } = require('./src/router');
const { logger } = require('./src/utils/logger');
const { responseHelper } = require('./src/utils/response');
const { corsHeaders } = require('./src/middleware/cors');

/**
 * 云函数主入口
 * @param {Object} event - 请求事件对象
 * @param {Object} context - 云函数上下文
 */
exports.main_handler = async (event, context) => {
  const startTime = Date.now();
  
  try {
    // 解析请求信息
    const request = parseRequest(event);
    
    logger.info(`[REQUEST] ${request.method} ${request.path}`, {
      ip: request.ip,
      userAgent: request.userAgent
    });

    // 处理 OPTIONS 预检请求
    if (request.method === 'OPTIONS') {
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: ''
      };
    }

    // 路由分发
    const result = await router(request);
    
    const duration = Date.now() - startTime;
    logger.info(`[RESPONSE] ${request.method} ${request.path} - ${result.statusCode} (${duration}ms)`);

    return {
      statusCode: result.statusCode || 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify(result.body)
    };

  } catch (error) {
    logger.error('[ERROR] Unhandled exception:', error);
    
    return {
      statusCode: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify(responseHelper.error('服务器内部错误', 500))
    };
  }
};

/**
 * 解析请求对象
 */
function parseRequest(event) {
  const headers = event.headers || {};
  const queryString = event.queryString || {};
  
  let body = {};
  if (event.body) {
    try {
      body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } catch (e) {
      body = {};
    }
  }

  // 从 API 网关路径参数中获取实际路径
  let path = event.path || '/';
  if (event.pathParameters && event.pathParameters.path) {
    path = '/api/' + event.pathParameters.path;
  }

  return {
    method: event.httpMethod || 'GET',
    path: path,
    headers: headers,
    query: queryString,
    body: body,
    ip: headers['x-forwarded-for'] || headers['x-real-ip'] || '',
    userAgent: headers['user-agent'] || ''
  };
}
