/**
 * 云函数管理控制器
 */
const { responseHelper } = require('../utils/response');
const { validator } = require('../utils/validator');
const { logger } = require('../utils/logger');
const functionService = require('../services/functionService');
const logService = require('../services/logService');

// 支持的运行时环境
const RUNTIMES = ['Nodejs16.13', 'Nodejs18.15', 'Python3.9', 'Python3.10', 'Go1.x', 'Java11'];
const REGIONS = ['ap-guangzhou', 'ap-shanghai', 'ap-beijing', 'ap-chengdu', 'ap-hongkong'];

const functionController = {
  /**
   * 获取云函数列表
   */
  async list(request) {
    const { page = 1, pageSize = 10, name, runtime, status } = request.query;
    
    const pageNum = validator.number(page, 1, 1000, '页码');
    const size = validator.number(pageSize, 1, 100, '每页条数');

    const result = await functionService.findAll({
      page: pageNum,
      pageSize: size,
      name,
      runtime,
      status
    });

    return responseHelper.page(result.list, result.total, pageNum, size);
  },

  /**
   * 获取云函数详情
   */
  async getById(request) {
    const { id } = request.params;
    const func = await functionService.findById(parseInt(id));
    
    if (!func) {
      return responseHelper.error('云函数不存在', 404);
    }

    return responseHelper.success(func);
  },

  /**
   * 创建云函数记录
   */
  async create(request) {
    const { 
      name, 
      description, 
      runtime, 
      handler, 
      region,
      timeout = 30,
      memorySize = 128 
    } = request.body;
    
    // 参数校验
    validator.required(name, '函数名称');
    validator.required(runtime, '运行时环境');
    validator.required(handler, '入口函数');
    validator.length(name, 2, 100, '函数名称');
    validator.enum(runtime, RUNTIMES, '运行时环境');
    validator.enum(region || 'ap-guangzhou', REGIONS, '地域');
    validator.number(timeout, 1, 900, '超时时间');
    validator.number(memorySize, 64, 3072, '内存大小');

    // 检查函数名是否已存在
    const existingFunc = await functionService.findByName(name);
    if (existingFunc) {
      return responseHelper.error('函数名称已存在', 400);
    }

    // 创建函数记录
    const funcId = await functionService.create({
      name,
      description,
      runtime,
      handler,
      region: region || 'ap-guangzhou',
      timeout,
      memorySize,
      status: 'Active',
      createdBy: request.user.id
    });

    // 记录操作日志
    await logService.create({
      userId: request.user.id,
      module: '云函数管理',
      action: 'CREATE',
      description: `创建云函数: ${name}`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('Function created', { createdBy: request.user.id, funcId });

    return responseHelper.success({ id: funcId }, '云函数创建成功');
  },

  /**
   * 更新云函数记录
   */
  async update(request) {
    const { id } = request.params;
    const { description, runtime, handler, region, timeout, memorySize, status } = request.body;
    
    const funcId = parseInt(id);
    const func = await functionService.findById(funcId);
    
    if (!func) {
      return responseHelper.error('云函数不存在', 404);
    }

    const updateData = {};
    if (description !== undefined) updateData.description = description;
    if (runtime !== undefined) {
      validator.enum(runtime, RUNTIMES, '运行时环境');
      updateData.runtime = runtime;
    }
    if (handler !== undefined) updateData.handler = handler;
    if (region !== undefined) {
      validator.enum(region, REGIONS, '地域');
      updateData.region = region;
    }
    if (timeout !== undefined) {
      validator.number(timeout, 1, 900, '超时时间');
      updateData.timeout = timeout;
    }
    if (memorySize !== undefined) {
      validator.number(memorySize, 64, 3072, '内存大小');
      updateData.memory_size = memorySize;
    }
    if (status !== undefined) updateData.status = status;

    await functionService.update(funcId, updateData);

    // 记录操作日志
    await logService.create({
      userId: request.user.id,
      module: '云函数管理',
      action: 'UPDATE',
      description: `更新云函数: ${func.name}`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('Function updated', { updatedBy: request.user.id, funcId });

    return responseHelper.success(null, '云函数更新成功');
  },

  /**
   * 删除云函数记录
   */
  async remove(request) {
    const { id } = request.params;
    const funcId = parseInt(id);
    
    const func = await functionService.findById(funcId);
    
    if (!func) {
      return responseHelper.error('云函数不存在', 404);
    }

    await functionService.remove(funcId);

    // 记录操作日志
    await logService.create({
      userId: request.user.id,
      module: '云函数管理',
      action: 'DELETE',
      description: `删除云函数: ${func.name}`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('Function deleted', { deletedBy: request.user.id, funcId });

    return responseHelper.success(null, '云函数删除成功');
  },

  /**
   * 调用云函数（模拟）
   */
  async invoke(request) {
    const { id } = request.params;
    const { payload = {} } = request.body;
    
    const funcId = parseInt(id);
    const func = await functionService.findById(funcId);
    
    if (!func) {
      return responseHelper.error('云函数不存在', 404);
    }

    // 模拟调用结果
    const invokeResult = {
      requestId: `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      duration: Math.floor(Math.random() * 1000) + 50,
      billDuration: Math.ceil((Math.floor(Math.random() * 1000) + 50) / 100) * 100,
      memUsage: Math.floor(Math.random() * func.memory_size * 0.8) + func.memory_size * 0.1,
      result: {
        statusCode: 200,
        body: JSON.stringify({ message: 'Function executed successfully', input: payload })
      }
    };

    // 记录调用日志
    await functionService.createInvokeLog({
      functionId: funcId,
      requestId: invokeResult.requestId,
      duration: invokeResult.duration,
      memUsage: Math.floor(invokeResult.memUsage),
      status: 'success',
      invokedBy: request.user.id
    });

    // 记录操作日志
    await logService.create({
      userId: request.user.id,
      module: '云函数管理',
      action: 'INVOKE',
      description: `调用云函数: ${func.name}`,
      ip: request.ip,
      userAgent: request.userAgent
    });

    logger.info('Function invoked', { invokedBy: request.user.id, funcId, requestId: invokeResult.requestId });

    return responseHelper.success(invokeResult, '云函数调用成功');
  },

  /**
   * 获取云函数调用日志
   */
  async getLogs(request) {
    const { id } = request.params;
    const { page = 1, pageSize = 20 } = request.query;
    
    const funcId = parseInt(id);
    const func = await functionService.findById(funcId);
    
    if (!func) {
      return responseHelper.error('云函数不存在', 404);
    }

    const pageNum = validator.number(page, 1, 1000, '页码');
    const size = validator.number(pageSize, 1, 100, '每页条数');

    const result = await functionService.getInvokeLogs({
      functionId: funcId,
      page: pageNum,
      pageSize: size
    });

    return responseHelper.page(result.list, result.total, pageNum, size);
  }
};

module.exports = functionController;
