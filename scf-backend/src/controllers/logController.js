/**
 * 操作日志控制器
 */
const { responseHelper } = require('../utils/response');
const { validator } = require('../utils/validator');
const logService = require('../services/logService');

const logController = {
  /**
   * 获取操作日志列表
   */
  async list(request) {
    const { 
      page = 1, 
      pageSize = 20, 
      module, 
      action, 
      startDate, 
      endDate 
    } = request.query;
    
    const pageNum = validator.number(page, 1, 1000, '页码');
    const size = validator.number(pageSize, 1, 100, '每页条数');

    const result = await logService.findAll({
      page: pageNum,
      pageSize: size,
      module,
      action,
      startDate,
      endDate
    });

    return responseHelper.page(result.list, result.total, pageNum, size);
  },

  /**
   * 导出操作日志
   */
  async exportLogs(request) {
    const { startDate, endDate, module, action } = request.query;

    const logs = await logService.exportLogs({
      startDate,
      endDate,
      module,
      action
    });

    // 转换为 CSV 格式
    const headers = ['ID', '用户', '模块', '操作', '描述', 'IP', '时间'];
    const rows = logs.map(log => [
      log.id,
      log.username || '-',
      log.module,
      log.action,
      log.description,
      log.ip,
      log.created_at
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return responseHelper.success({
      filename: `operation_logs_${new Date().toISOString().slice(0, 10)}.csv`,
      content: csv
    });
  }
};

module.exports = logController;
