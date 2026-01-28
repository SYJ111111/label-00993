# 腾讯云函数后台管理系统

基于 Vue 3 + Element Plus + 腾讯云函数 (SCF) 的后台管理系统，提供云函数的可视化管理功能。

## 1. How to Run

### 环境要求

- Node.js 18.x 或更高版本
- MySQL 8.0
- pnpm 或 npm

### 数据库初始化

```bash
# 1. 登录 MySQL
mysql -u root -p

# 2. 执行建表脚本
source scf-backend/sql/schema.sql
```

### 后端启动

```bash
# 进入后端目录
cd scf-backend

# 复制环境变量文件并修改配置
cp .env.example .env

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

后端服务将在 http://localhost:3000 启动

### 前端启动

```bash
# 进入前端目录
cd admin-frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务将在 http://localhost:8081 启动

### Docker 启动（可选）

```bash
# 1. 构建镜像（首次运行或代码更新后需要）
docker compose build

# 2. 启动所有服务（后台运行）
docker compose up -d

# 或者：构建并启动（一步完成）
docker compose up -d --build

# 3. 查看服务状态
docker compose ps

# 4. 查看日志
docker compose logs -f

# 5. 查看特定服务的日志
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql

# 6. 停止所有服务
docker compose stop

# 7. 停止并删除容器
docker compose down

# 8. 停止并删除容器、网络、数据卷（谨慎使用）
docker compose down -v

# 9. 重启服务
docker compose restart

# 10. 进入容器（调试用）
docker compose exec backend sh
docker compose exec mysql bash
```

### Docker 访问地址

启动成功后，可以通过以下地址访问：

- **前端管理界面**: http://localhost:8081
- **后端 API 服务**: http://localhost:3000
- **MySQL 数据库**: localhost:3307（用户名：scf_admin，密码：scf_admin123）

## 2. Services

| 服务 | 端口 | 说明 |
|------|------|------|
| admin-frontend | 8081 | 前端管理界面（本地开发：http://localhost:8081，Docker：http://localhost:8081） |
| scf-backend | 3000 | 后端 API 服务（本地开发：http://localhost:3000，Docker：http://localhost:3000） |
| mysql | 3307 | MySQL 数据库（Docker 映射端口，避免与本地 MySQL 冲突） |

### API 接口

| 模块 | 路径 | 说明 |
|------|------|------|
| 认证 | /api/auth/* | 登录、登出、获取用户信息 |
| 用户管理 | /api/users/* | 用户 CRUD 操作 |
| 云函数管理 | /api/functions/* | 云函数 CRUD、调用、日志 |
| 操作日志 | /api/logs/* | 操作日志查询、导出 |
| 仪表盘 | /api/dashboard/* | 统计数据、最近日志 |

## 3. 测试账号

| 用户名 | 密码 | 说明 |
|--------|------|------|
| admin | admin123 | 管理员账号 |
| demo | admin123 | 演示账号 |

## 4. 题目内容

使用 vue-element-plus-admin 开发一个腾讯云函数开发的后台管理项目。

---

## 功能特性

### 用户认证
- JWT Token 认证
- 登录/登出
- 会话持久化

### 仪表盘
- 统计卡片（用户数、函数数、调用次数等）
- 最近操作日志
- 快捷操作入口

### 云函数管理
- 函数列表（支持搜索、分页）
- 新增/编辑/删除函数
- 函数调用测试
- 调用日志查看

### 用户管理
- 用户列表（支持搜索、分页）
- 新增/编辑/删除用户
- 用户状态管理

### 操作日志
- 日志列表（支持筛选、分页）
- 日志导出（CSV 格式）

## 技术栈

### 前端
- Vue 3 + Composition API
- Vite 5
- Element Plus
- Pinia 状态管理
- Vue Router 4
- Axios
- SCSS

### 后端
- Node.js 18+
- 腾讯云函数 (SCF)
- Express (本地开发)
- MySQL 8.0
- JWT 认证
- bcryptjs 密码加密

## 项目结构

```
├── admin-frontend/          # 前端项目
│   ├── src/
│   │   ├── api/             # API 接口
│   │   │   ├── auth.js
│   │   │   ├── dashboard.js
│   │   │   ├── function.js
│   │   │   ├── log.js
│   │   │   ├── request.js
│   │   │   └── user.js
│   │   ├── layout/          # 布局组件
│   │   │   └── index.vue
│   │   ├── router/          # 路由配置
│   │   │   └── index.js
│   │   ├── store/           # 状态管理
│   │   │   └── user.js
│   │   ├── styles/          # 全局样式
│   │   │   └── index.scss
│   │   ├── views/           # 页面视图
│   │   │   ├── dashboard/   # 仪表盘
│   │   │   ├── functions/   # 云函数管理
│   │   │   ├── login/       # 登录页
│   │   │   ├── logs/        # 操作日志
│   │   │   └── users/       # 用户管理
│   │   ├── App.vue
│   │   ├── main.js
│   │   ├── auto-imports.d.ts
│   │   └── components.d.ts
│   ├── public/              # 静态资源
│   │   └── vite.svg
│   ├── Dockerfile           # Docker 镜像配置
│   ├── index.html
│   ├── nginx.conf           # Nginx 配置
│   ├── package.json
│   └── vite.config.js
│
├── scf-backend/             # 后端项目
│   ├── src/
│   │   ├── config/          # 配置文件
│   │   │   ├── database.js
│   │   │   └── mock-database.js
│   │   ├── controllers/     # 控制器
│   │   │   ├── authController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── functionController.js
│   │   │   ├── logController.js
│   │   │   └── userController.js
│   │   ├── middleware/      # 中间件
│   │   │   ├── auth.js
│   │   │   └── cors.js
│   │   ├── services/        # 服务层
│   │   │   ├── functionService.js
│   │   │   ├── logService.js
│   │   │   └── userService.js
│   │   ├── utils/           # 工具类
│   │   │   ├── encoding.js
│   │   │   ├── logger.js
│   │   │   ├── response.js
│   │   │   └── validator.js
│   │   └── router.js        # 路由配置
│   ├── sql/                 # SQL 脚本
│   │   ├── schema.sql       # 数据库表结构
│   │   └── fix-encoding.sql # 编码修复脚本
│   ├── Dockerfile           # Docker 镜像配置
│   ├── .env.example         # 环境变量示例
│   ├── fix-encoding.js      # 编码修复工具
│   ├── index.js             # 云函数入口
│   ├── local-server.js      # 本地开发服务器
│   ├── serverless.yml       # 云函数配置
│   └── package.json
│
├── docs/                    # 项目文档
│   └── project_design.md    # 设计文档
│
├── docker-compose.yml       # Docker 编排
├── .gitignore
└── README.md
```

## 部署说明

### 腾讯云函数部署

1. 安装 Serverless CLI

```bash
npm install -g serverless
```

2. 配置腾讯云密钥

```bash
serverless credentials set --secretId xxx --secretKey xxx
```

3. 部署云函数

```bash
cd scf-backend
serverless deploy
```

### 前端部署

```bash
cd admin-frontend

# 构建生产版本
npm run build

# 部署 dist 目录到静态服务器或 CDN
```

## License

MIT
