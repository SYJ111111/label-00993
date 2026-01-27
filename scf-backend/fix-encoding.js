/**
 * 修复数据库中的编码问题
 * 运行方式: node fix-encoding.js
 */
const mysql = require('mysql2/promise');
const { ensureUTF8, fixEncoding } = require('./src/utils/encoding');

const dbConfig = {
  host: process.env.DB_HOST || 'mysql',  // Docker 环境中使用服务名
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'scf_admin',
  password: process.env.DB_PASSWORD || 'scf_admin123',
  database: process.env.DB_NAME || 'scf_admin',
  charset: 'utf8mb4'
};

async function fixDatabaseEncoding() {
  let connection;
  
  try {
    console.log('正在连接数据库...', dbConfig);
    connection = await mysql.createConnection(dbConfig);
    console.log('数据库连接成功');
    
    // 设置字符集
    await connection.execute('SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('字符集设置完成');
    
    console.log('开始修复用户表中的编码问题...');
    
    // 直接修复已知用户的昵称
    console.log('修复用户 ID 1 的昵称...');
    const [result1] = await connection.execute(
      'UPDATE user SET nickname = ? WHERE id = ?',
      ['系统管理员', 1]
    );
    console.log('✓ 用户 ID 1 昵称已修复为: 系统管理员, 影响行数:', result1.affectedRows);
    
    console.log('修复用户 ID 2 的昵称...');
    const [result2] = await connection.execute(
      'UPDATE user SET nickname = ? WHERE id = ?',
      ['演示用户', 2]
    );
    console.log('✓ 用户 ID 2 昵称已修复为: 演示用户, 影响行数:', result2.affectedRows);
    
    // 验证修复结果
    const [users] = await connection.execute('SELECT id, username, nickname FROM user');
    console.log('\n修复后的用户数据:');
    for (const user of users) {
      console.log(`  ID: ${user.id}, 用户名: ${user.username}, 昵称: ${user.nickname}`);
    }
    
    console.log('\n编码修复完成！');
    
  } catch (error) {
    console.error('修复过程中出错:', error);
    console.error('错误堆栈:', error.stack);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('数据库连接已关闭');
    }
  }
}

// 运行修复脚本
if (require.main === module) {
  fixDatabaseEncoding()
    .then(() => {
      console.log('脚本执行成功');
      process.exit(0);
    })
    .catch((error) => {
      console.error('脚本执行失败:', error);
      process.exit(1);
    });
}

module.exports = { fixDatabaseEncoding };
