import request from './request'

/**
 * 获取操作日志列表
 */
export function getLogList(params) {
  return request({
    url: '/logs',
    method: 'get',
    params
  })
}

/**
 * 导出操作日志
 */
export function exportLogs(params) {
  return request({
    url: '/logs/export',
    method: 'get',
    params
  })
}
