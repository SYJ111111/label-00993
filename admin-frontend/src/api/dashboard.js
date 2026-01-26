import request from './request'

/**
 * 获取仪表盘统计数据
 */
export function getDashboardStats() {
  return request({
    url: '/dashboard/stats',
    method: 'get'
  })
}

/**
 * 获取最近操作日志
 */
export function getRecentLogs() {
  return request({
    url: '/dashboard/recent-logs',
    method: 'get'
  })
}
