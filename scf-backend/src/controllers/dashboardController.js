/**
 * 仪表盘控制器
 */
const { responseHelper } = require('../utils/response');
const userService = require('../services/userService');
const functionService = require('../services/functionService');
const logService = require('../services/logService');

const dashboardController = {
  /**
   * 获取仪表盘统计数据
   */
  async getStats(request) {
    const [userCount, functionCount, todayInvokeCount, todayLogCount] = await Promise.all([
      userService.count(),
      functionService.count(),
      functionService.getTodayInvokeCount(),
      logService.getTodayCount()
    ]);

    return responseHelper.success({
      userCount,
      functionCount,
      todayInvokeCount,
      todayLogCount
    });
  },

  /**
   * 获取最近操作日志
   */
  async getRecentLogs(request) {
    const logs = await logService.getRecent(10);
    return responseHelper.success(logs);
  }
};

module.exports = dashboardController;
