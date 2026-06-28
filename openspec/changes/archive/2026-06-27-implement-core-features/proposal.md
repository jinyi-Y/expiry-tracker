## 为什么

项目当前处于骨架阶段：所有服务端路由返回硬编码占位数据，前端 Pinia Store 未接入真实 API，数据库连接未初始化，无种子数据。需要将整个系统从骨架推进到可运行、可演示的完整应用。

## 变更内容

- **数据库连接初始化**：创建 Prisma Client 单例并接入所有路由，确保 `server/.env` 配置可用
- **种子数据脚本**：创建 `server/prisma/seed.ts`，插入 15 个默认分类 + 20+ 条示例商品数据，覆盖各过期状态
- **商品 API 实现**：6 个路由全部接入 Prisma，支持分页/搜索/筛选/排序，联合分类表查询
- **分类 API 实现**：4 个路由接入 Prisma，删除分类时自动将关联商品 `category` 置空
- **偏好 API 实现**：2 个路由接入 Prisma，支持 key-value 读写
- **Zod 校验接入**：将已定义的 Zod schema 接入路由中间件，拦截非法请求
- **前端 Store 接入 API**：`useProductStore`、分类/偏好相关 store 改为真实 HTTP 调用
- **定时提醒逻辑**：`node-cron` 定时检查即将到期商品，输出提醒日志（预留通知扩展点）
- **Prisma 迁移**：生成初始迁移文件用于数据库建表

## 能力

### 新增能力

- `db-connection`: Prisma Client 单例、数据库连接管理与健康检查
- `seed-data`: 种子数据脚本，含 15 个默认分类和 20+ 条示例商品
- `product-api`: 商品 CRUD 全链路 — 路由 → Prisma → 前端 Store
- `category-api`: 分类 CRUD 全链路 + 删除级联处理
- `preference-api`: 偏好设置读写 API
- `reminder-cron`: 定时检查即将过期商品并输出提醒
- `api-validation`: Zod 请求体校验中间件接入

### 修改的能力

<!-- 无现有 spec 需要修改 —— 所有能力均为新增 -->

## 影响范围

- **服务端路由**：`server/src/routes/products.ts`、`categories.ts`、`preferences.ts` 全部重写
- **服务端入口**：`server/src/index.ts` 新增 Prisma 连接启动/关闭逻辑
- **新文件**：`server/prisma/seed.ts`、`server/src/lib/prisma.ts`、`server/src/middleware/validate.ts`
- **前端 Store**：`client/src/stores/product.ts` 接入真实 API
- **package.json**：`server/package.json` 新增 `prisma.seed` 配置
- **数据库**：`server/prisma/schema.prisma` 已就绪，需生成迁移
