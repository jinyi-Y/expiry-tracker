# 保质期提醒系统 · Expiry Tracker

全栈 PC Web 应用，用于追踪商品保质期并在到期前自动发送提醒。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Vue 3 + TypeScript + Vite |
| UI 组件库 | Element Plus（自动导入） |
| 状态管理 | Pinia |
| 路由 | Vue Router 4（HTML5 History 模式） |
| HTTP 客户端 | Axios |
| 后端框架 | Express + TypeScript |
| ORM | Prisma + MySQL |
| 数据校验 | Zod |
| 定时任务 | node-cron |
| 日期处理 | dayjs |
| 包管理 | npm workspaces（monorepo） |

## 功能特性

- **商品管理** — 添加、编辑、查看、搜索、筛选及分页浏览商品
- **保质期追踪** — 自动计算剩余天数，五级状态标识（已过期 / 3天内 / 7天内 / 30天内 / 30天后）
- **分类管理** — 自定义商品分类及颜色标签
- **定时提醒** — 基于 cron 表达式定时扫描到期商品，按配置的提醒节点推送通知
- **偏好设置** — 键值对存储全局配置项
- **主题切换** — 支持亮色 / 暗色模式
- **响应式布局** — 适配 PC 端不同分辨率

## 项目结构

```
pc-expiry-tracker/
├── client/                       # 前端项目
│   ├── src/
│   │   ├── api/index.ts          # Axios 实例（baseURL: /api, 10s 超时）
│   │   ├── router/index.ts       # 路由配置（6 个路由）
│   │   ├── stores/
│   │   │   ├── product.ts        # 商品状态管理 + 过期状态计算
│   │   │   ├── category.ts       # 分类状态管理
│   │   │   └── theme.ts          # 主题切换
│   │   ├── types/index.ts        # TypeScript 类型定义 + 常量
│   │   └── views/
│   │       ├── SplashPage.vue    # / — 启动页
│   │       ├── ProductListPage.vue   # /products — 商品列表
│   │       ├── AddProductPage.vue    # /products/add — 添加商品
│   │       ├── ProductDetailPage.vue # /products/:id — 商品详情
│   │       ├── EditProductPage.vue   # /products/:id/edit — 编辑商品
│   │       └── CategoryManagePage.vue # /categories — 分类管理
│   ├── vite.config.ts            # Vite 配置（代理 /api → :3000, 自动导入）
│   └── index.html
├── server/                       # 后端项目
│   ├── src/
│   │   ├── index.ts              # 入口：数据库连接 + HTTP 服务 + cron 注册
│   │   ├── app.ts                # Express 应用（路由挂载 + 中间件）
│   │   ├── routes/
│   │   │   ├── products.ts       # /api/products — 商品 CRUD
│   │   │   ├── categories.ts     # /api/categories — 分类管理
│   │   │   └── preferences.ts    # /api/preferences — 偏好设置
│   │   ├── middleware/
│   │   │   └── errorHandler.ts   # 全局错误处理
│   │   └── lib/
│   │       └── prisma.ts         # Prisma Client 实例
│   └── prisma/
│       └── schema.prisma         # 数据库 Schema（3 表）
├── .env.example                  # 环境变量模板
├── package.json                  # 根 monorepo 配置
└── CLAUDE.md                     # 开发指南
```

## 快速开始

### 环境要求

- Node.js ≥ 18
- MySQL 数据库
- npm

### 安装与运行

```bash
# 1. 克隆项目并安装依赖
git clone <repo-url>
cd pc-expiry-tracker
npm install

# 2. 配置环境变量
cp server/.env.example server/.env
# 编辑 server/.env，填入 MySQL 连接信息

# 3. 初始化数据库
npm run db:push     # 推送 Schema 到 MySQL
npm run db:generate # 生成 Prisma Client

# 4. 启动开发服务器（前后端同时启动）
npm run dev
# 前端: http://localhost:5173
# 后端: http://localhost:3000
# API:  http://localhost:5173/api (通过 Vite 代理)
```

### 环境变量说明

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `DATABASE_URL` | MySQL 连接串 | `mysql://root:password@localhost:3306/expiry_tracker` |
| `PORT` | 后端端口 | `3000` |
| `REMINDER_CRON` | 提醒 cron 表达式 | `0 9 * * *`（每天 9:00） |

## 数据库表结构

### products — 商品表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BigInt (自增) | 主键 |
| name | VarChar(50) | 商品名称 |
| category | VarChar(50) | 分类名称 |
| production_date | Date | 生产日期 |
| expiry_date | Date | 保质期截止日期 |
| shelf_life_days | Int | 保质期天数 |
| reminder_days | VarChar(50) | 提醒节点（逗号分隔，如 `"30,7,3,1"`）|
| notes | Text | 备注 |
| created_at | DateTime | 创建时间 |
| updated_at | DateTime | 更新时间 |

### categories — 分类表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BigInt (自增) | 主键 |
| name | VarChar(50) | 分类名称（唯一） |
| color | VarChar(7) | 颜色值（如 `#4CAF50`） |

### preferences — 偏好设置表

| 字段 | 类型 | 说明 |
|------|------|------|
| key_name | VarChar(50) | 键名（联合主键） |
| key_value | Text | 键值 |

## 保质期状态体系

系统根据距到期日的剩余天数自动计算商品状态：

| 状态 | 标识 | 条件 | 颜色 |
|------|------|------|------|
| `expired` | 已过期 | 已超过到期日 | `#9E9E9E` 灰 |
| `critical` | 3天内过期 | ≤ 3 天 | `#F44336` 红 |
| `warning` | 7天内过期 | ≤ 7 天 | `#FF9800` 橙 |
| `caution` | 30天内过期 | ≤ 30 天 | `#FFC107` 黄 |
| `safe` | 30天后过期 | > 30 天 | `#4CAF50` 绿 |

## API 接口

所有 API 响应统一使用 `{ success, data, message?, error? }` 格式。

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查（含数据库连接状态） |
| GET | `/api/products` | 查询商品列表（支持分页、搜索、筛选、排序） |
| GET | `/api/products/:id` | 获取商品详情 |
| POST | `/api/products` | 添加商品 |
| PUT | `/api/products/:id` | 更新商品 |
| DELETE | `/api/products/:id` | 删除商品 |
| GET | `/api/categories` | 获取分类列表 |
| POST | `/api/categories` | 添加分类 |
| PUT | `/api/categories/:id` | 更新分类 |
| DELETE | `/api/categories/:id` | 删除分类 |
| GET | `/api/preferences` | 获取偏好设置 |
| PUT | `/api/preferences` | 更新偏好设置 |

## 可用命令

```bash
npm run dev          # 同时启动前端 :5173 和后端 :3000
npm run dev:client   # 仅启动前端
npm run dev:server   # 仅启动后端（tsx watch 热重载）
npm run build        # 构建前端 + 后端
npm run db:push      # 推送 Prisma Schema 到 MySQL
npm run db:generate  # 重新生成 Prisma Client
npm run db:studio    # 打开 Prisma Studio 管理界面
```

## 开发说明

- **Vite 代理**：开发环境下 `/api` 请求由 Vite 代理转发到 `http://localhost:3000`，无需配置 CORS。
- **Element Plus 自动导入**：组件和 API 由 `unplugin-auto-import` + `unplugin-vue-components` 按需加载，无需手动注册。
- **Prisma Migrations**：`prisma/migrations/` 目录已被 `.gitignore` 排除，各环境使用 `db push` 同步 Schema。
- **BigInt 序列化**：入口文件通过修改 `BigInt.prototype.toJSON` 将 Prisma BigInt ID 转换为 Number 返回前端。

## 许可证

MIT
