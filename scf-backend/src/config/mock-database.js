/**
 * 模拟数据库 - 用于本地开发测试
 * 当无法连接真实数据库时使用内存存储
 */
const bcrypt = require('bcryptjs');

// 生成加密密码 (admin123) - 使用 bcrypt 加密
const hashedPassword = '$2a$10$RqX8PiRGqfigqkqvBi2eP.Ol/oHtE3SSY0XMO9YGjDEUgls9wEnQO';

// 使用 Unicode 转义序列确保字符串编码正确（不依赖文件编码）
const SYSTEM_ADMIN = '\u7CFB\u7EDF\u7BA1\u7406\u5458'; // 系统管理员
const DEMO_USER = '\u6F14\u793A\u7528\u6237'; // 演示用户

// 模拟数据存储
const mockData = {
  users: [
    {
      id: 1,
      username: 'admin',
      password: hashedPassword,
      nickname: SYSTEM_ADMIN,
      email: 'admin@example.com',
      avatar: null,
      status: 1,
      created_at: new Date('2024-01-01 00:00:00'),
      updated_at: new Date()
    },
    {
      id: 2,
      username: 'demo',
      password: hashedPassword,
      nickname: DEMO_USER,
      email: 'demo@example.com',
      avatar: null,
      status: 1,
      created_at: new Date('2024-01-02 00:00:00'),
      updated_at: new Date()
    }
  ],
  functions: [
    {
      id: 1,
      name: 'hello-world',
      description: 'Hello World 示例函数',
      runtime: 'Nodejs16.13',
      handler: 'index.main_handler',
      region: 'ap-guangzhou',
      timeout: 30,
      memory_size: 128,
      status: 'Active',
      created_by: 1,
      created_at: new Date('2024-01-01 10:00:00'),
      updated_at: new Date()
    },
    {
      id: 2,
      name: 'image-processor',
      description: '图片处理函数',
      runtime: 'Python3.9',
      handler: 'index.main_handler',
      region: 'ap-shanghai',
      timeout: 60,
      memory_size: 256,
      status: 'Active',
      created_by: 1,
      created_at: new Date('2024-01-02 10:00:00'),
      updated_at: new Date()
    },
    {
      id: 3,
      name: 'data-sync',
      description: '数据同步函数',
      runtime: 'Nodejs18.15',
      handler: 'index.main_handler',
      region: 'ap-beijing',
      timeout: 120,
      memory_size: 512,
      status: 'Inactive',
      created_by: 1,
      created_at: new Date('2024-01-03 10:00:00'),
      updated_at: new Date()
    }
  ],
  invokeLogs: [],
  operationLogs: [
    {
      id: 1,
      user_id: 1,
      module: '\u8BA4\u8BC1\u7BA1\u7406', // 认证管理
      action: 'LOGIN',
      description: '\u7528\u6237 admin \u767B\u5F55\u6210\u529F', // 用户 admin 登录成功
      ip: '127.0.0.1',
      user_agent: 'Mozilla/5.0',
      created_at: new Date('2024-01-15 09:00:00')
    },
    {
      id: 2,
      user_id: 1,
      module: '\u7528\u6237\u7BA1\u7406', // 用户管理
      action: 'CREATE',
      description: '\u521B\u5EFA\u7528\u6237: testuser', // 创建用户: testuser
      ip: '127.0.0.1',
      user_agent: 'Mozilla/5.0',
      created_at: new Date('2024-01-15 10:30:00')
    },
    {
      id: 3,
      user_id: 1,
      module: '\u7528\u6237\u7BA1\u7406', // 用户管理
      action: 'UPDATE',
      description: '\u66F4\u65B0\u7528\u6237: demo', // 更新用户: demo
      ip: '127.0.0.1',
      user_agent: 'Mozilla/5.0',
      created_at: new Date('2024-01-15 11:00:00')
    },
    {
      id: 4,
      user_id: 1,
      module: '\u4E91\u51FD\u6570\u7BA1\u7406', // 云函数管理
      action: 'CREATE',
      description: '\u521B\u5EFA\u4E91\u51FD\u6570: hello-world', // 创建云函数: hello-world
      ip: '127.0.0.1',
      user_agent: 'Mozilla/5.0',
      created_at: new Date('2024-01-16 14:20:00')
    },
    {
      id: 5,
      user_id: 1,
      module: '\u4E91\u51FD\u6570\u7BA1\u7406', // 云函数管理
      action: 'INVOKE',
      description: '\u8C03\u7528\u4E91\u51FD\u6570: hello-world', // 调用云函数: hello-world
      ip: '127.0.0.1',
      user_agent: 'Mozilla/5.0',
      created_at: new Date('2024-01-16 15:00:00')
    },
    {
      id: 6,
      user_id: 1,
      module: '\u4E91\u51FD\u6570\u7BA1\u7406', // 云函数管理
      action: 'DELETE',
      description: '\u5220\u9664\u4E91\u51FD\u6570: old-function', // 删除云函数: old-function
      ip: '127.0.0.1',
      user_agent: 'Mozilla/5.0',
      created_at: new Date('2024-01-17 09:15:00')
    }
  ],
  counters: {
    users: 2,
    functions: 3,
    invokeLogs: 0,
    operationLogs: 6
  }
};

// 模拟查询函数
async function query(sql, params = []) {
  const sqlLower = sql.toLowerCase().trim();
  
  // 解析 SQL 类型
  if (sqlLower.startsWith('select')) {
    return handleSelect(sql, params);
  } else if (sqlLower.startsWith('insert')) {
    return handleInsert(sql, params);
  } else if (sqlLower.startsWith('update')) {
    return handleUpdate(sql, params);
  } else if (sqlLower.startsWith('delete')) {
    return handleDelete(sql, params);
  }
  
  return [];
}

function handleSelect(sql, params) {
  const sqlLower = sql.toLowerCase();
  
  // 用户查询
  if (sqlLower.includes('from user') || sqlLower.includes('from `user`')) {
    // 根据用户名精确查询（登录时需要密码）
    // 注意：要区分 username = ? (精确匹配) 和 username LIKE ? (模糊查询)
    if (sqlLower.includes('username = ?')) {
      const username = params[0];
      const user = mockData.users.find(u => u.username === username);
      if (user) {
        // 检查是否查询了密码字段（SELECT * 或包含 password）
        if (sqlLower.includes('select *') || sqlLower.includes('password')) {
          // 返回包含密码的完整用户对象，格式化日期
          return [{
            ...user,
            created_at: user.created_at instanceof Date 
              ? user.created_at.toISOString().replace('T', ' ').substring(0, 19)
              : user.created_at,
            updated_at: user.updated_at instanceof Date 
              ? user.updated_at.toISOString().replace('T', ' ').substring(0, 19)
              : user.updated_at
          }];
        } else {
          // 不包含密码字段的查询，格式化日期
          const { password, ...userWithoutPassword } = user;
          return [{
            ...userWithoutPassword,
            created_at: userWithoutPassword.created_at instanceof Date 
              ? userWithoutPassword.created_at.toISOString().replace('T', ' ').substring(0, 19)
              : userWithoutPassword.created_at,
            updated_at: userWithoutPassword.updated_at instanceof Date 
              ? userWithoutPassword.updated_at.toISOString().replace('T', ' ').substring(0, 19)
              : userWithoutPassword.updated_at
          }];
        }
      }
      return [];
    }
    // 根据ID查询
    if (sqlLower.includes('id = ?')) {
      const id = parseInt(params[0]);
      const user = mockData.users.find(u => u.id === id);
      if (user) {
        // 检查是否查询了密码字段
        if (sqlLower.includes('select *') || sqlLower.includes('password')) {
          // 格式化日期
          return [{
            ...user,
            created_at: user.created_at instanceof Date 
              ? user.created_at.toISOString().replace('T', ' ').substring(0, 19)
              : user.created_at,
            updated_at: user.updated_at instanceof Date 
              ? user.updated_at.toISOString().replace('T', ' ').substring(0, 19)
              : user.updated_at
          }];
        } else {
          // 格式化日期
          const { password, ...userWithoutPassword } = user;
          return [{
            ...userWithoutPassword,
            created_at: userWithoutPassword.created_at instanceof Date 
              ? userWithoutPassword.created_at.toISOString().replace('T', ' ').substring(0, 19)
              : userWithoutPassword.created_at,
            updated_at: userWithoutPassword.updated_at instanceof Date 
              ? userWithoutPassword.updated_at.toISOString().replace('T', ' ').substring(0, 19)
              : userWithoutPassword.updated_at
          }];
        }
      }
      return [];
    }
    // 列表查询和计数查询 - 需要应用过滤条件
    let filteredList = mockData.users.map(u => {
      const { password, ...userWithoutPassword } = u;
      // 确保日期字段格式正确
      return {
        ...userWithoutPassword,
        created_at: userWithoutPassword.created_at instanceof Date 
          ? userWithoutPassword.created_at.toISOString().replace('T', ' ').substring(0, 19)
          : userWithoutPassword.created_at,
        updated_at: userWithoutPassword.updated_at instanceof Date 
          ? userWithoutPassword.updated_at.toISOString().replace('T', ' ').substring(0, 19)
          : userWithoutPassword.updated_at
      };
    });
    
    // 判断是否是计数查询（countSql 不包含 LIMIT）
    const isCountQuery = sqlLower.includes('count(*)') && !sqlLower.includes('limit');
    
    // 解析 SQL 中的 WHERE 条件
    // 参数顺序：username LIKE (如果有), status = (如果有), LIMIT pageSize, OFFSET offset
    let paramIndex = 0;
    
    // 处理 username LIKE 条件
    if (sqlLower.includes('username like')) {
      if (paramIndex < params.length) {
        const usernamePattern = params[paramIndex];
        if (typeof usernamePattern === 'string' && usernamePattern.includes('%')) {
          const searchUsername = usernamePattern.replace(/%/g, '').toLowerCase();
          filteredList = filteredList.filter(u => 
            u.username.toLowerCase().includes(searchUsername)
          );
          paramIndex++;
        }
      }
    }
    
    // 处理 status = 条件
    if (sqlLower.includes('status =')) {
      if (paramIndex < params.length) {
        const statusValue = params[paramIndex];
        // status 可能是数字或字符串
        const statusNum = typeof statusValue === 'string' ? parseInt(statusValue) : statusValue;
        if (statusNum === 0 || statusNum === 1) {
          filteredList = filteredList.filter(u => u.status === statusNum);
          paramIndex++;
        }
      }
    }
    
    // 计数查询 - 直接返回过滤后的总数
    if (isCountQuery) {
      return [{ total: filteredList.length }];
    }
    
    // 列表查询 - 应用分页
    // 分页参数总是在最后：LIMIT pageSize, OFFSET offset
    // 所以需要从 params 中提取最后两个参数（跳过过滤条件参数）
    return paginateResults(filteredList, sql, params);
  }
  
  // 云函数查询
  if (sqlLower.includes('from cloud_function')) {
    if (sqlLower.includes('where cf.id') || sqlLower.includes('where id')) {
      const id = parseInt(params[0]);
      const func = mockData.functions.find(f => f.id === id);
      if (func) {
        const user = mockData.users.find(u => u.id === func.created_by);
        return [{ ...func, creator_name: user?.username || null }];
      }
      return [];
    }
    if (sqlLower.includes('where name') || sqlLower.includes('where cf.name')) {
      const func = mockData.functions.find(f => f.name === params[0]);
      return func ? [func] : [];
    }
    // 解析 WHERE 条件并应用过滤
    let filteredList = mockData.functions.map(f => {
      const user = mockData.users.find(u => u.id === f.created_by);
      return { ...f, creator_name: user?.username || null };
    });
    
    // 判断是否是计数查询（countSql 不包含 LIMIT）
    const isCountQuery = sqlLower.includes('count(*)') && !sqlLower.includes('limit');
    
    // 解析 SQL 中的 WHERE 条件
    // 参数顺序：name LIKE, runtime =, status =, [LIMIT pageSize, OFFSET offset]
    let paramIndex = 0;
    
    // 处理 name LIKE 条件
    if (sqlLower.includes('cf.name like') || sqlLower.includes('name like')) {
      if (paramIndex < params.length) {
        const namePattern = params[paramIndex];
        if (typeof namePattern === 'string' && namePattern.includes('%')) {
          const searchName = namePattern.replace(/%/g, '').toLowerCase();
          filteredList = filteredList.filter(f => 
            f.name.toLowerCase().includes(searchName)
          );
          paramIndex++;
        }
      }
    }
    
    // 处理 runtime = 条件
    if (sqlLower.includes('cf.runtime =') || sqlLower.includes('runtime =')) {
      if (paramIndex < params.length) {
        const runtimeValue = params[paramIndex];
        if (runtimeValue && typeof runtimeValue === 'string') {
          filteredList = filteredList.filter(f => f.runtime === runtimeValue);
          paramIndex++;
        }
      }
    }
    
    // 处理 status = 条件
    if (sqlLower.includes('cf.status =') || sqlLower.includes('status =')) {
      if (paramIndex < params.length) {
        const statusValue = params[paramIndex];
        if (statusValue === 'Active' || statusValue === 'Inactive') {
          filteredList = filteredList.filter(f => f.status === statusValue);
          paramIndex++;
        }
      }
    }
    
    // 计数查询 - 直接返回过滤后的总数
    if (isCountQuery) {
      return [{ total: filteredList.length }];
    }
    
    // 列表查询 - 应用分页（分页参数在最后两个位置）
    return paginateResults(filteredList, sql, params);
  }
  
  // 调用日志查询
  if (sqlLower.includes('from function_invoke_log')) {
    if (sqlLower.includes('count(*)') && sqlLower.includes('curdate')) {
      const today = new Date().toDateString();
      const count = mockData.invokeLogs.filter(l => 
        new Date(l.created_at).toDateString() === today
      ).length;
      return [{ total: count }];
    }
    if (sqlLower.includes('count(*)')) {
      const funcId = parseInt(params[0]);
      const count = mockData.invokeLogs.filter(l => l.function_id === funcId).length;
      return [{ total: count }];
    }
    // 列表查询
    const funcId = parseInt(params[0]);
    let list = mockData.invokeLogs
      .filter(l => l.function_id === funcId)
      .map(l => {
        const user = mockData.users.find(u => u.id === l.invoked_by);
        return { ...l, invoked_by_name: user?.username || null };
      });
    return paginateResults(list, sql, params);
  }
  
  // 操作日志查询
  if (sqlLower.includes('from operation_log')) {
    // 判断是否是计数查询（countSql 不包含 LIMIT）
    const isCountQuery = sqlLower.includes('count(*)') && !sqlLower.includes('limit');
    
    // 先映射用户信息（保持 created_at 为 Date 对象以便后续比较）
    let filteredList = mockData.operationLogs.map(l => {
      const user = mockData.users.find(u => u.id === l.user_id);
      return { 
        ...l, 
        username: user?.username || null
      };
    });
    
    // 处理今日计数查询
    if (isCountQuery && sqlLower.includes('curdate')) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const count = filteredList.filter(l => {
        const logDate = l.created_at instanceof Date ? l.created_at : new Date(l.created_at);
        return logDate >= today && logDate < tomorrow;
      }).length;
      return [{ total: count }];
    }
    
    // 解析 SQL 中的 WHERE 条件
    // 参数顺序：module = (如果有), action = (如果有), created_at >= (如果有), created_at <= (如果有), LIMIT pageSize, OFFSET offset
    let paramIndex = 0;
    
    // 处理 module = 条件
    if (sqlLower.includes('ol.module =') || sqlLower.includes('module =')) {
      if (paramIndex < params.length) {
        const moduleValue = params[paramIndex];
        if (moduleValue && typeof moduleValue === 'string') {
          filteredList = filteredList.filter(l => l.module === moduleValue);
          paramIndex++;
        }
      }
    }
    
    // 处理 action = 条件
    if (sqlLower.includes('ol.action =') || sqlLower.includes('action =')) {
      if (paramIndex < params.length) {
        const actionValue = params[paramIndex];
        if (actionValue && typeof actionValue === 'string') {
          filteredList = filteredList.filter(l => l.action === actionValue);
          paramIndex++;
        }
      }
    }
    
    // 处理 created_at >= 条件（开始日期）
    if (sqlLower.includes('ol.created_at >=') || sqlLower.includes('created_at >=')) {
      if (paramIndex < params.length) {
        const startDate = params[paramIndex];
        if (startDate && typeof startDate === 'string') {
          const startDateTime = new Date(startDate);
          startDateTime.setHours(0, 0, 0, 0);
          filteredList = filteredList.filter(l => {
            const logDate = l.created_at instanceof Date ? l.created_at : new Date(l.created_at);
            return logDate >= startDateTime;
          });
          paramIndex++;
        }
      }
    }
    
    // 处理 created_at <= 条件（结束日期）
    if (sqlLower.includes('ol.created_at <=') || sqlLower.includes('created_at <=')) {
      if (paramIndex < params.length) {
        const endDateStr = params[paramIndex];
        if (endDateStr && typeof endDateStr === 'string') {
          // 处理结束日期，可能包含时间部分（如 "2024-01-01 23:59:59"）
          const endDateTime = new Date(endDateStr);
          // 如果只有日期部分，设置为当天的 23:59:59
          if (!endDateStr.includes(' ')) {
            endDateTime.setHours(23, 59, 59, 999);
          }
          filteredList = filteredList.filter(l => {
            const logDate = l.created_at instanceof Date ? l.created_at : new Date(l.created_at);
            return logDate <= endDateTime;
          });
          paramIndex++;
        }
      }
    }
    
    // 计数查询 - 直接返回过滤后的总数
    if (isCountQuery) {
      return [{ total: filteredList.length }];
    }
    
    // 列表查询 - 先排序，再格式化日期，最后应用分页
    filteredList.sort((a, b) => {
      const dateA = a.created_at instanceof Date ? a.created_at : new Date(a.created_at);
      const dateB = b.created_at instanceof Date ? b.created_at : new Date(b.created_at);
      return dateB - dateA; // 降序：最新的在前
    });
    
    // 格式化日期字段为字符串（用于返回）
    filteredList = filteredList.map(l => ({
      ...l,
      created_at: l.created_at instanceof Date 
        ? l.created_at.toISOString().replace('T', ' ').substring(0, 19)
        : l.created_at
    }));
    
    return paginateResults(filteredList, sql, params);
  }
  
  return [];
}

function handleInsert(sql, params) {
  const sqlLower = sql.toLowerCase();
  
  if (sqlLower.includes('into user') || sqlLower.includes('into `user`')) {
    const newId = ++mockData.counters.users;
    mockData.users.push({
      id: newId,
      username: params[0],
      password: params[1],
      nickname: params[2],
      email: params[3],
      status: params[4],
      avatar: null,
      created_at: new Date(),
      updated_at: new Date()
    });
    return { insertId: newId };
  }
  
  if (sqlLower.includes('into cloud_function')) {
    const newId = ++mockData.counters.functions;
    mockData.functions.push({
      id: newId,
      name: params[0],
      description: params[1],
      runtime: params[2],
      handler: params[3],
      region: params[4],
      timeout: params[5],
      memory_size: params[6],
      status: params[7],
      created_by: params[8],
      created_at: new Date(),
      updated_at: new Date()
    });
    return { insertId: newId };
  }
  
  if (sqlLower.includes('into function_invoke_log')) {
    const newId = ++mockData.counters.invokeLogs;
    mockData.invokeLogs.push({
      id: newId,
      function_id: params[0],
      request_id: params[1],
      duration: params[2],
      mem_usage: params[3],
      status: params[4],
      invoked_by: params[5],
      created_at: new Date()
    });
    return { insertId: newId };
  }
  
  if (sqlLower.includes('into operation_log')) {
    const newId = ++mockData.counters.operationLogs;
    mockData.operationLogs.push({
      id: newId,
      user_id: params[0],
      module: params[1],
      action: params[2],
      description: params[3],
      ip: params[4],
      user_agent: params[5],
      created_at: new Date()
    });
    return { insertId: newId };
  }
  
  return { insertId: 0 };
}

function handleUpdate(sql, params) {
  const sqlLower = sql.toLowerCase();
  
  if (sqlLower.includes('user set') || sqlLower.includes('`user` set')) {
    const id = params[params.length - 1];
    const user = mockData.users.find(u => u.id === id);
    if (user) {
      // 简单更新逻辑
      const updateFields = params.slice(0, -1);
      // 解析 SET 子句
      const setMatch = sql.match(/set\s+(.+)\s+where/i);
      if (setMatch) {
        const setParts = setMatch[1].split(',').map(s => s.trim());
        let paramIndex = 0;
        setParts.forEach(part => {
          const [field] = part.split('=').map(s => s.trim());
          if (field && !field.includes('NOW()') && !field.includes('updated_at')) {
            user[field] = params[paramIndex++];
          }
        });
        user.updated_at = new Date();
      }
    }
    return { affectedRows: user ? 1 : 0 };
  }
  
  if (sqlLower.includes('cloud_function set')) {
    const id = params[params.length - 1];
    const func = mockData.functions.find(f => f.id === id);
    if (func) {
      const setMatch = sql.match(/set\s+(.+)\s+where/i);
      if (setMatch) {
        const setParts = setMatch[1].split(',').map(s => s.trim());
        let paramIndex = 0;
        setParts.forEach(part => {
          const [field] = part.split('=').map(s => s.trim());
          if (field && !field.includes('NOW()') && !field.includes('updated_at')) {
            func[field] = params[paramIndex++];
          }
        });
        func.updated_at = new Date();
      }
    }
    return { affectedRows: func ? 1 : 0 };
  }
  
  return { affectedRows: 0 };
}

function handleDelete(sql, params) {
  const sqlLower = sql.toLowerCase();
  
  if (sqlLower.includes('from user') || sqlLower.includes('from `user`')) {
    const id = params[0];
    const index = mockData.users.findIndex(u => u.id === id);
    if (index !== -1) {
      mockData.users.splice(index, 1);
      return { affectedRows: 1 };
    }
  }
  
  if (sqlLower.includes('from cloud_function')) {
    const id = params[0];
    const index = mockData.functions.findIndex(f => f.id === id);
    if (index !== -1) {
      mockData.functions.splice(index, 1);
      return { affectedRows: 1 };
    }
  }
  
  if (sqlLower.includes('from function_invoke_log')) {
    const funcId = params[0];
    mockData.invokeLogs = mockData.invokeLogs.filter(l => l.function_id !== funcId);
    return { affectedRows: 1 };
  }
  
  return { affectedRows: 0 };
}

function paginateResults(list, sql, params) {
  const sqlLower = sql.toLowerCase();
  
  // 检查是否有 LIMIT 和 OFFSET
  const limitMatch = sqlLower.match(/limit\s+(\?|\d+)/);
  const offsetMatch = sqlLower.match(/offset\s+(\?|\d+)/);
  
  if (limitMatch) {
    // LIMIT 和 OFFSET 参数总是在最后
    // 参数顺序：...过滤条件..., LIMIT pageSize, OFFSET offset
    let limit, offset;
    
    if (offsetMatch) {
      // 有 OFFSET：倒数第二个是 LIMIT，最后一个是 OFFSET
      limit = parseInt(params[params.length - 2]) || 10;
      offset = parseInt(params[params.length - 1]) || 0;
    } else {
      // 只有 LIMIT：最后一个是 LIMIT
      limit = parseInt(params[params.length - 1]) || 10;
      offset = 0;
    }
    
    return list.slice(offset, offset + limit);
  }
  
  return list;
}

function paginateAndFilter(list, sql, params) {
  return paginateResults(list, sql, params);
}

async function transaction(callback) {
  // 模拟事务 - 直接执行
  return await callback({
    execute: async (sql, params) => query(sql, params)
  });
}

function getPool() {
  return {
    getConnection: async () => ({
      execute: async (sql, params) => [await query(sql, params)],
      release: () => {}
    })
  };
}

module.exports = { query, transaction, getPool };
