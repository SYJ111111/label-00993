/**
 * 编码工具函数
 * 确保字符串使用正确的 UTF-8 编码
 */

/**
 * 确保字符串是有效的 UTF-8 编码
 * @param {string} str - 输入字符串
 * @returns {string} - 有效的 UTF-8 字符串
 */
function ensureUTF8(str) {
  if (!str || typeof str !== 'string') {
    return str || '';
  }
  
  try {
    // 尝试将字符串转换为 Buffer 再转回，确保编码正确
    const buffer = Buffer.from(str, 'utf8');
    return buffer.toString('utf8');
  } catch (e) {
    // 如果转换失败，尝试修复
    try {
      // 假设是 Latin-1 编码错误解释的 UTF-8，尝试修复
      const buffer = Buffer.from(str, 'latin1');
      return buffer.toString('utf8');
    } catch (e2) {
      console.error('Failed to fix encoding:', e2);
      return str;
    }
  }
}

/**
 * 修复可能的编码错误
 * 如果字符串看起来像是 UTF-8 被错误解释为 Latin-1，尝试修复
 * @param {string} str - 可能编码错误的字符串
 * @returns {string} - 修复后的字符串
 */
function fixEncoding(str) {
  if (!str || typeof str !== 'string') {
    return str || '';
  }
  
  // 如果已经是正确的中文字符，直接返回
  if (/[\u4e00-\u9fa5]/.test(str)) {
    return str;
  }
  
  // 检查是否包含乱码字符（UTF-8 被错误解释为 Latin-1 的典型特征）
  // 例如：ç³»ç»Ÿç®¡ç†å'˜ 这种模式
  const latin1Pattern = /[àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ]/;
  
  if (latin1Pattern.test(str) && str.length > 0) {
    try {
      // 尝试将 Latin-1 字节重新解释为 UTF-8
      // 这是修复 UTF-8 被错误解释为 Latin-1 的标准方法
      const buffer = Buffer.from(str, 'latin1');
      const fixed = buffer.toString('utf8');
      
      // 检查修复后的字符串是否包含中文字符
      if (/[\u4e00-\u9fa5]/.test(fixed)) {
        return fixed;
      }
    } catch (e) {
      // 修复失败，继续尝试其他方法
    }
  }
  
  // 如果字符串看起来像是乱码，尝试其他修复方法
  // 检查是否包含典型的乱码模式
  if (str.includes('ç') || str.includes('»') || str.includes('Ÿ') || str.includes('³')) {
    try {
      // 方法1: 将字符串作为 Latin-1 编码的字节重新解释为 UTF-8
      const bytes = [];
      for (let i = 0; i < str.length; i++) {
        bytes.push(str.charCodeAt(i));
      }
      const buffer = Buffer.from(bytes);
      const fixed = buffer.toString('utf8');
      
      if (/[\u4e00-\u9fa5]/.test(fixed)) {
        return fixed;
      }
      
      // 方法2: 直接使用 Latin-1 到 UTF-8 的转换
      const buffer2 = Buffer.from(str, 'latin1');
      const fixed2 = buffer2.toString('utf8');
      
      if (/[\u4e00-\u9fa5]/.test(fixed2)) {
        return fixed2;
      }
    } catch (e) {
      // 修复失败
    }
  }
  
  return str;
}

module.exports = { ensureUTF8, fixEncoding };
