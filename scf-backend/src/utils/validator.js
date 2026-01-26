/**
 * 参数校验工具
 */
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
    this.name = 'ValidationError';
  }
}

const validator = {
  /**
   * 必填校验
   */
  required(value, fieldName) {
    if (value === undefined || value === null || value === '') {
      throw new ValidationError(`${fieldName}不能为空`);
    }
    return value;
  },

  /**
   * 字符串长度校验
   */
  length(value, min, max, fieldName) {
    if (typeof value !== 'string') {
      throw new ValidationError(`${fieldName}必须是字符串`);
    }
    if (value.length < min || value.length > max) {
      throw new ValidationError(`${fieldName}长度必须在${min}-${max}之间`);
    }
    return value;
  },

  /**
   * 邮箱格式校验
   */
  email(value, fieldName = '邮箱') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      throw new ValidationError(`${fieldName}格式不正确`);
    }
    return value;
  },

  /**
   * 数字校验
   */
  number(value, min, max, fieldName) {
    const num = Number(value);
    if (isNaN(num)) {
      throw new ValidationError(`${fieldName}必须是数字`);
    }
    if (min !== undefined && num < min) {
      throw new ValidationError(`${fieldName}不能小于${min}`);
    }
    if (max !== undefined && num > max) {
      throw new ValidationError(`${fieldName}不能大于${max}`);
    }
    return num;
  },

  /**
   * 枚举值校验
   */
  enum(value, allowedValues, fieldName) {
    if (!allowedValues.includes(value)) {
      throw new ValidationError(`${fieldName}必须是以下值之一: ${allowedValues.join(', ')}`);
    }
    return value;
  }
};

module.exports = { validator, ValidationError };
