import request from './request'

/**
 * 获取云函数列表
 */
export function getFunctionList(params) {
  return request({
    url: '/functions',
    method: 'get',
    params
  })
}

/**
 * 获取云函数详情
 */
export function getFunctionById(id) {
  return request({
    url: `/functions/${id}`,
    method: 'get'
  })
}

/**
 * 创建云函数
 */
export function createFunction(data) {
  return request({
    url: '/functions',
    method: 'post',
    data
  })
}

/**
 * 更新云函数
 */
export function updateFunction(id, data) {
  return request({
    url: `/functions/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除云函数
 */
export function deleteFunction(id) {
  return request({
    url: `/functions/${id}`,
    method: 'delete'
  })
}

/**
 * 调用云函数
 */
export function invokeFunction(id, payload) {
  return request({
    url: `/functions/${id}/invoke`,
    method: 'post',
    data: { payload }
  })
}

/**
 * 获取云函数调用日志
 */
export function getFunctionLogs(id, params) {
  return request({
    url: `/functions/${id}/logs`,
    method: 'get',
    params
  })
}
