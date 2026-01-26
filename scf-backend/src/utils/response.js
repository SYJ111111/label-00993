/**
 * 统一响应格式工具
 */
const responseHelper = {
  /**
   * 成功响应
   */
  success(data = null, message = '操作成功') {
    return {
      code: 0,
      message,
      data
    };
  },

  /**
   * 分页数据响应
   */
  page(list, total, page, pageSize) {
    return {
      code: 0,
      message: '操作成功',
      data: {
        list,
        total,
        page,
        pageSize
      }
    };
  },

  /**
   * 错误响应
   */
  error(message = '操作失败', code = 500) {
    return {
      code,
      message,
      data: null
    };
  }
};

module.exports = { responseHelper };
