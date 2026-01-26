# 腾讯云函数后台管理系统 - 项目设计文档

## 1. 系统架构

```mermaid
flowchart TD
    subgraph Frontend["前端 - Admin Frontend"]
        A[Vue 3 + Element Plus] --> B[Pinia 状态管理]
        B --> C[Axios HTTP 客户端]
    end
    
    subgraph Backend["后端 - 腾讯云函数 SCF"]
        D[API Gateway] --> E[云函数入口]
        E --> F[用户认证函数]
        E --> G[云函数管理函数]
        E --> H[操作日志函数]
        E --> I[用户管理函数]
    end
    
    subgraph Database["数据存储"]
        J[(MySQL / 云数据库)]
    end
    
    C --> D
    F --> J
    G --> J
    H --> J
    I --> J
```

## 2. ER 图

```mermaid
erDiagram
    USER ||--o{ OPERATION_LOG : creates
    USER ||--o{ CLOUD_FUNCTION : manages
    
    USER {
        int id PK
        string username UK
        string password
        string nickname
        string email
        string avatar
        int status
        datetime created_at
        datetime updated_at
    }
    
    CLOUD_FUNCTION {
        int id PK
        string name UK
        string description
        string runtime
        string handler
        string region
        int timeout
        int memory_size
        string status
        int created_by FK
        datetime created_at
        datetime updated_at
    }
    
    OPERATION_LOG {
        int id PK
        int user_id FK
        string module
        string action
        string description
        string ip
        string user_agent
        datetime created_at
    }
```

## 3. 接口清单

### 3.1 认证模块 (AuthController)

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/logout | 用户登出 |
| GET | /api/auth/info | 获取当前用户信息 |

### 3.2 用户管理模块 (UserController)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/users | 获取用户列表 |
| GET | /api/users/:id | 获取用户详情 |
| POST | /api/users | 创建用户 |
| PUT | /api/users/:id | 更新用户 |
| DELETE | /api/users/:id | 删除用户 |

### 3.3 云函数管理模块 (FunctionController)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/functions | 获取云函数列表 |
| GET | /api/functions/:id | 获取云函数详情 |
| POST | /api/functions | 创建云函数记录 |
| PUT | /api/functions/:id | 更新云函数记录 |
| DELETE | /api/functions/:id | 删除云函数记录 |
| POST | /api/functions/:id/invoke | 调用云函数 |
| GET | /api/functions/:id/logs | 获取云函数调用日志 |

### 3.4 操作日志模块 (LogController)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/logs | 获取操作日志列表 |
| GET | /api/logs/export | 导出操作日志 |

## 4. UI/UX 规范

### 4.1 色彩系统

| 用途 | 色值 | 说明 |
|------|------|------|
| 主色调 | #409EFF | Element Plus 默认蓝 |
| 成功色 | #67C23A | 操作成功状态 |
| 警告色 | #E6A23C | 警告提示 |
| 危险色 | #F56C6C | 错误/删除操作 |
| 信息色 | #909399 | 辅助信息 |
| 背景色 | #F5F7FA | 页面背景 |
| 卡片背景 | #FFFFFF | 卡片/面板背景 |

### 4.2 字体规范

- 主标题: 20px, font-weight: 600
- 副标题: 16px, font-weight: 500
- 正文: 14px, font-weight: 400
- 辅助文字: 12px, font-weight: 400
- 字体族: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", Arial, sans-serif

### 4.3 间距规范

- 页面边距: 24px
- 卡片内边距: 20px
- 元素间距: 16px
- 紧凑间距: 8px

### 4.4 圆角规范

- 卡片圆角: 8px
- 按钮圆角: 4px
- 输入框圆角: 4px
- 标签圆角: 4px

### 4.5 阴影规范

- 卡片阴影: 0 2px 12px 0 rgba(0, 0, 0, 0.1)
- 弹窗阴影: 0 4px 16px 0 rgba(0, 0, 0, 0.15)

## 5. 功能模块详情

### 5.1 登录页面
- 居中卡片式布局
- 用户名/密码表单
- 记住登录状态
- 登录按钮带 Loading 效果

### 5.2 仪表盘
- 数据统计卡片 (用户数、函数数、今日调用次数等)
- 最近操作日志
- 快捷操作入口

### 5.3 用户管理
- 用户列表表格 (支持分页、搜索)
- 新增/编辑用户弹窗
- 用户状态开关
- 删除确认

### 5.4 云函数管理
- 函数列表表格
- 函数详情抽屉
- 函数调用测试面板
- 调用日志查看

### 5.5 操作日志
- 日志列表表格 (支持时间范围筛选)
- 日志导出功能
