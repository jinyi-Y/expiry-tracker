# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

保质期提醒系统 (Expiry Tracker) — 全栈 PC Web 应用，用于追踪商品保质期并在到期前发送提醒。

**技术栈**: Vue 3 + TypeScript + Vite + Element Plus (前端) / Express + Prisma + MySQL + node-cron (后端)
**包管理**: npm workspaces monorepo (`client/` + `server/`)

## 常用命令

```bash
npm install              # 安装所有依赖（含 workspaces）
npm run dev              # 同时启动前端 :5173 和后端 :3000
npm run dev:client       # 仅前端
npm run dev:server       # 仅后端（tsx watch 热重载）
npm run build            # 构建前端 + 后端
npm run db:push          # 推送 Prisma schema 到 MySQL
npm run db:generate      # 重新生成 Prisma Client
npm run db:studio        # 打开 Prisma Studio 管理界面
```

## 环境变量

`server/.env`（需从 `.env.example` 复制配置）:

- `DATABASE_URL` — MySQL 连接串，格式 `mysql://user:pass@host:3306/expiry_tracker`
- `PORT` — 服务端端口，默认 3000
- `REMINDER_CRON` — 到期提醒 cron 表达式，默认 `"0 9 * * *"`（每天上午 9:00）

## 架构要点

### 前后端通信

Vite 开发服务器将 `/api` 请求代理到 `http://localhost:3000`（见 [vite.config.ts](client/vite.config.ts)）。
前端 Axios 实例（[client/src/api/index.ts](client/src/api/index.ts)）的 `baseURL` 为 `/api`，超时 10 秒。
所有 API 响应的统一格式为 `{ success, data, message?, error? }`。

### 保质期状态计算

`useProductStore`（[client/src/stores/product.ts](client/src/stores/product.ts)）中的 `getExpiryStatus()` 根据距到期日的天数将商品分为五级状态：

| 状态 | 条件 |
|------|------|
| `expired` | 已过期（< 0 天） |
| `critical` | ≤ 3 天 |
| `warning` | ≤ 7 天 |
| `caution` | ≤ 30 天 |
| `safe` | > 30 天 |

`EXPIRY_STATUS_MAP` 常量（[client/src/types/index.ts](client/src/types/index.ts)）为每种状态定义了中文标签和颜色。

### 数据库

三表结构（[server/prisma/schema.prisma](server/prisma/schema.prisma)）：
- **products** — 商品，核心字段：`name`, `category`, `productionDate`, `expiryDate`, `shelfLifeDays`, `reminderDays`（逗号分隔的天数，如 `"30,7,3,1"`）, `notes`
- **categories** — 分类，包含 `name`（唯一）和 `color`（如 `#4CAF50`）
- **preferences** — 键值对存储（`keyName` + `keyValue`），不设独立 id

Prisma migrations 已被 `.gitignore` 排除。

### 前端自动导入

Element Plus 组件和 API 通过 `unplugin-auto-import` + `unplugin-vue-components` 自动导入，无需手动注册。
生成声明文件 `client/auto-imports.d.ts` 和 `client/components.d.ts`（见 [vite.config.ts](client/vite.config.ts)）。

### 服务端定时任务

`node-cron` 用于定时检查即将到期的商品并发送提醒。cron 表达式从 `REMINDER_CRON` 环境变量读取。提醒逻辑尚未接入数据库（当前为骨架代码）。

### 路由结构

六个前端路由，均使用 HTML5 History 模式（[client/src/router/index.ts](client/src/router/index.ts)）：
`/` → 启动页 → `/products` → 商品列表 → `/products/add` | `/products/:id` | `/products/:id/edit`；`/categories` → 分类管理。

## 当前开发状态

**所有服务端路由均为骨架代码**（返回硬编码占位数据，标注 TODO）。Zod 校验 schema 已定义但未接入路由。前端 Store 和视图中所有需要 API 调用的位置均标注 TODO。数据库 schema 已定义但无迁移记录。

**已就绪的部分**: 前端路由、组件布局、Pinia Store 结构、主题切换（亮/暗）、API 客户端函数签名、TypeScript 类型体系。