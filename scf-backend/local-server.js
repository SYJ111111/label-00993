/**
 * 本地开发服务器
 * 用于本地调试云函数
 */
const express = require('express');
const cors = require('cors');
const { main_handler } = require('./index');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ charset: 'utf-8' }));
app.use(express.urlencoded({ extended: true, charset: 'utf-8' }));

// 将所有请求转发到云函数处理器
app.all('/api/*', async (req, res) => {
  try {
    // 构造云函数事件对象
    const event = {
      httpMethod: req.method,
      path: req.path,
      headers: req.headers,
      queryString: req.query,
      body: JSON.stringify(req.body),
      pathParameters: {
        path: req.path.replace('/api/', '')
      }
    };

    // 调用云函数处理器
    const result = await main_handler(event, {});

    // 设置响应头（确保字符编码）
    Object.entries(result.headers || {}).forEach(([key, value]) => {
      res.setHeader(key, value);
    });
    
    // 确保 Content-Type 包含 charset
    if (!res.getHeader('Content-Type') || !res.getHeader('Content-Type').includes('charset')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }

    // 返回响应
    res.status(result.statusCode || 200);
    
    if (typeof result.body === 'string') {
      // result.body 已经是 JSON 字符串，直接发送
      // 确保设置正确的 Content-Type 和 charset
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(result.body, 'utf8');
    } else {
      // 如果是对象，使用 res.json()，但先设置 charset
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.json(result.body);
    }
  } catch (error) {
    console.error('Server Error:', error);
    console.error('Error Stack:', error.stack);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误: ' + error.message,
      data: null
    });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`\n🚀 Local development server running at http://localhost:${PORT}`);
  console.log(`📝 API Base URL: http://localhost:${PORT}/api\n`);
});
