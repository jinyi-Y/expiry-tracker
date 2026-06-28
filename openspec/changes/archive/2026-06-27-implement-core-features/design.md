## 背景

当前项目骨架完整但无实现：服务端路由返回硬编码数据，前端 Store 未连接 API，Prisma schema 已定义但无 Client 单例、无迁移、无种子数据。技术栈为 Vue 3 + Express + Prisma + MySQL 的 monorepo。

参考文档 `保质期提醒系统.md`（v1.0.0，2026-06-24）已明确所有功能规格、API 设计、数据库设计和过期状态定义。

## 目标 / 非目标

**目标：**
- 建立 Prisma Client 单例并通过所有路由读写 MySQL
- 编写种子数据脚本，覆盖 15 个默认分类和 20+ 条商品（覆盖所有过期状态）
- 实现 12 个 API 路由的真实逻辑（商品 6 + 分类 4 + 偏好 2）
- Zod 校验中间件接入商品/分类路由
- 前端 Store `useProductStore` 接入真实 API
- node-cron 定时任务检查即将到期商品并输出日志
- 生成初始 Prisma 迁移

**非目标：**
- 不引入用户认证系统（单用户应用）
- 不添加 WebSocket 实时推送
- 不实现邮件/短信通知功能（仅日志输出）
- 不修改前端 UI 布局和视觉设计
- 不添加单元测试/E2E 测试框架

## 技术决策

### 1. Prisma Client 管理 — 单例模式

**选择**：在 `server/src/lib/prisma.ts` 创建并导出全局单例，`app.ts` 不持有引用。

**备选方案**：依赖注入到 Express 中间件 → 拒绝，过度设计。每个路由文件单独 new PrismaClient → 拒绝，浪费连接池。

### 2. 种子数据脚本 — 分离的 npm script

**选择**：`server/prisma/seed.ts` + `package.json` 中 `prisma.seed` 配置。

**备选方案**：手写 SQL → 拒绝，Prisma 种子脚本与 schema 类型一致，更安全。

### 3. 分类-商品关系 — 松散字符串引用

**选择**：保持当前 schema 设计（Product.category 为 VARCHAR，非外键）。删除分类时，在路由层手动将关联商品的 category 字段置空，而非 CASCADE 删除。

**备选方案**：添加外键约束 → 拒绝，需求文档明确删除分类仅置空关联商品分类字段，不删除商品。

### 4. API 响应格式 — 统一包装

**选择**：所有路由沿用当前 `{ success, data, message }` 格式。列表类接口附加 `{ total, page, pageSize, totalPages, statistics }`。

**备选方案**：直接返回数据体 → 拒绝，需求文档已定义统一响应格式。

### 5. Zod 校验 — 路由级中间件

**选择**：创建通用的 `validate(schema)` 中间件工厂函数，对 POST/PUT 路由按需挂载。

**备选方案**：在路由处理函数内手动校验 → 拒绝，引入中间件更符合 Express 惯例。

### 6. 定时提醒 — cron + 日志

**选择**：`node-cron` 在 `server/src/index.ts` 启动后注册，读取 `REMINDER_CRON` 环境变量。查询 `reminderDays` 匹配当前距到期天数的商品，输出到 console。

**备选方案**：引入 Bull/BullMQ 任务队列 → 拒绝，过重。仅需轻量定时打印日志。

## 风险与权衡

- **MySQL 未安装风险** → 重启时若 MySQL 不可用，Prisma 连接失败导致进程退出。缓解措施：`server/src/index.ts` 中 `prisma.$connect()` 失败时打印明确错误信息，告知用户检查 MySQL 和 `.env` 配置。
- **种子数据重复风险** → `seed.ts` 重复执行可能插入重复数据。缓解措施：使用 `upsert` 按唯一键（分类名）检查是否存在，商品按 name+expiryDate 去重。
- **前端 Store 类型漂移** → API 返回数据与 TypeScript 类型不一致。缓解措施：服务端路由使用 Zod schema 约束输出，前端类型定义已从 `types/index.ts` 统一导出。

## 迁移计划

1. 确保 MySQL 运行且 `DATABASE_URL` 已配置
2. 运行 `npx prisma db push` 同步表结构（当前无 migration 历史）
3. 运行 `npx prisma db seed` 填充种子数据
4. 启动 `npm run dev` 验证前后端联通
5. 无需回滚：种子数据为开发/演示用途，生产环境可跳过 seed 步骤

## 待解决问题

- 无。需求文档已覆盖所有功能规格，CLAUDE.md 已覆盖开发命令和架构约束。
