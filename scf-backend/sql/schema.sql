-- 腾讯云函数后台管理系统 - 数据库初始化脚本
-- Database: scf_admin
-- MySQL 8.0+

-- 设置字符集，确保中文正确显示
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;
SET character_set_connection = utf8mb4;

-- 创建数据库
CREATE DATABASE IF NOT EXISTS scf_admin DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE scf_admin;

-- =============================================
-- 用户表
-- =============================================
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（加密存储）',
  `nickname` VARCHAR(100) DEFAULT NULL COMMENT '昵称',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- =============================================
-- 云函数表
-- =============================================
DROP TABLE IF EXISTS `cloud_function`;
CREATE TABLE `cloud_function` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '函数ID',
  `name` VARCHAR(100) NOT NULL COMMENT '函数名称',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '函数描述',
  `runtime` VARCHAR(50) NOT NULL COMMENT '运行时环境',
  `handler` VARCHAR(100) NOT NULL COMMENT '入口函数',
  `region` VARCHAR(50) NOT NULL DEFAULT 'ap-guangzhou' COMMENT '地域',
  `timeout` INT NOT NULL DEFAULT 30 COMMENT '超时时间（秒）',
  `memory_size` INT NOT NULL DEFAULT 128 COMMENT '内存大小（MB）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'Active' COMMENT '状态：Active-运行中，Inactive-已停用',
  `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_name` (`name`),
  KEY `idx_runtime` (`runtime`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='云函数表';

-- =============================================
-- 函数调用日志表
-- =============================================
DROP TABLE IF EXISTS `function_invoke_log`;
CREATE TABLE `function_invoke_log` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `function_id` INT UNSIGNED NOT NULL COMMENT '函数ID',
  `request_id` VARCHAR(100) NOT NULL COMMENT '请求ID',
  `duration` INT NOT NULL DEFAULT 0 COMMENT '执行时长（毫秒）',
  `mem_usage` INT NOT NULL DEFAULT 0 COMMENT '内存使用（MB）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'success' COMMENT '状态：success-成功，failed-失败',
  `invoked_by` INT UNSIGNED DEFAULT NULL COMMENT '调用人ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_function_id` (`function_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_invoked_by` (`invoked_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='函数调用日志表';

-- =============================================
-- 操作日志表
-- =============================================
DROP TABLE IF EXISTS `operation_log`;
CREATE TABLE `operation_log` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户ID',
  `module` VARCHAR(50) NOT NULL COMMENT '模块名称',
  `action` VARCHAR(50) NOT NULL COMMENT '操作类型',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '操作描述',
  `ip` VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_module` (`module`),
  KEY `idx_action` (`action`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- =============================================
-- 初始化数据
-- =============================================

-- 插入管理员账号 (密码: admin123)
INSERT INTO `user` (`username`, `password`, `nickname`, `email`, `status`) VALUES
('admin', '$2a$10$RqX8PiRGqfigqkqvBi2eP.Ol/oHtE3SSY0XMO9YGjDEUgls9wEnQO', '系统管理员', 'admin@example.com', 1),
('demo', '$2a$10$RqX8PiRGqfigqkqvBi2eP.Ol/oHtE3SSY0XMO9YGjDEUgls9wEnQO', '演示用户', 'demo@example.com', 1);

-- 插入示例云函数
INSERT INTO `cloud_function` (`name`, `description`, `runtime`, `handler`, `region`, `timeout`, `memory_size`, `status`, `created_by`) VALUES
('hello-world', 'Hello World 示例函数', 'Nodejs16.13', 'index.main_handler', 'ap-guangzhou', 30, 128, 'Active', 1),
('image-processor', '图片处理函数', 'Python3.9', 'index.main_handler', 'ap-shanghai', 60, 256, 'Active', 1),
('data-sync', '数据同步函数', 'Nodejs18.15', 'index.main_handler', 'ap-beijing', 120, 512, 'Inactive', 1);

-- 插入示例操作日志
INSERT INTO `operation_log` (`user_id`, `module`, `action`, `description`, `ip`) VALUES
(1, '认证管理', 'LOGIN', '用户 admin 登录成功', '127.0.0.1'),
(1, '云函数管理', 'CREATE', '创建云函数: hello-world', '127.0.0.1'),
(1, '云函数管理', 'CREATE', '创建云函数: image-processor', '127.0.0.1');
