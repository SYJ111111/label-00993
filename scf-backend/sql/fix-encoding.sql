-- 修复用户表中的编码问题
-- 将乱码的昵称修复为正确的中文

USE scf_admin;

-- 修复管理员昵称
UPDATE user SET nickname = '系统管理员' WHERE id = 1 AND nickname != '系统管理员';

-- 修复演示用户昵称
UPDATE user SET nickname = '演示用户' WHERE id = 2 AND nickname != '演示用户';

-- 查看修复结果
SELECT id, username, nickname, HEX(nickname) as nickname_hex FROM user;
