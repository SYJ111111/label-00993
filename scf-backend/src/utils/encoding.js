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
  const latin1Pattern = /[àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ]/;
  
  // 方法1: 尝试将 Latin-1 字节重新解释为 UTF-8（单次解码）
  if (latin1Pattern.test(str) && str.length > 0) {
    try {
      // 将字符串的每个字符的 charCode 作为字节，重新解释为 UTF-8
      const bytes = [];
      for (let i = 0; i < str.length; i++) {
        bytes.push(str.charCodeAt(i));
      }
      const buffer = Buffer.from(bytes);
      const fixed = buffer.toString('utf8');
      
      // 检查修复后的字符串是否包含中文字符
      if (/[\u4e00-\u9fa5]/.test(fixed)) {
        return fixed;
      }
    } catch (e) {
      // 修复失败，继续尝试其他方法
    }
  }
  
  // 方法2: 双重解码（处理双重编码的情况）
  // 这种情况通常发生在：UTF-8 字符串被错误地当作 Latin-1 读取，然后又用 UTF-8 编码了一次
  try {
    // 第一次解码：将字符串作为 Latin-1 字节序列，转换为 UTF-8
    const bytes1 = [];
    for (let i = 0; i < str.length; i++) {
      bytes1.push(str.charCodeAt(i));
    }
    const buffer1 = Buffer.from(bytes1);
    const decoded1 = buffer1.toString('utf8');
    
    // 如果第一次解码后包含中文字符，返回
    if (/[\u4e00-\u9fa5]/.test(decoded1)) {
      return decoded1;
    }
    
    // 如果第一次解码后还是乱码，尝试第二次解码
    if (decoded1.length > 0 && (latin1Pattern.test(decoded1) || decoded1.includes('ç') || decoded1.includes('»'))) {
      const bytes2 = [];
      for (let i = 0; i < decoded1.length; i++) {
        bytes2.push(decoded1.charCodeAt(i));
      }
      const buffer2 = Buffer.from(bytes2);
      const decoded2 = buffer2.toString('utf8');
      
      if (/[\u4e00-\u9fa5]/.test(decoded2)) {
        return decoded2;
      }
    }
  } catch (e) {
    // 修复失败
  }
  
  // 方法3: 使用 Buffer.from(str, 'latin1') 方式（更直接的方法）
  try {
    const buffer = Buffer.from(str, 'latin1');
    const fixed = buffer.toString('utf8');
    
    if (/[\u4e00-\u9fa5]/.test(fixed)) {
      return fixed;
    }
    
    // 如果还是乱码，尝试双重解码
    if (latin1Pattern.test(fixed) || fixed.includes('ç') || fixed.includes('»')) {
      const buffer2 = Buffer.from(fixed, 'latin1');
      const fixed2 = buffer2.toString('utf8');
      if (/[\u4e00-\u9fa5]/.test(fixed2)) {
        return fixed2;
      }
    }
  } catch (e) {
    // 修复失败
  }
  
  // 方法4: 特殊处理已知的乱码模式
  // 根据数据库中的 HEX 值，这些可能是双重编码的中文
  // 系统管理员 -> ç³»ç»Ÿç®¡ç†å'˜
  // 演示用户 -> ç³»ç»Ÿç®¡ç†å'˜
  const knownMappings = {
    // 这里可以根据实际乱码添加映射
  };
  
  if (knownMappings[str]) {
    return knownMappings[str];
  }
  
  return str;
}

module.exports = { ensureUTF8, fixEncoding };
