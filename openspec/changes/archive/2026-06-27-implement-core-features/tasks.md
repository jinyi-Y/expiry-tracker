## 1. 数据库连接与 Prisma Client

- [x] 1.1 创建 `server/src/lib/prisma.ts`，导出 PrismaClient 单例
- [x] 1.2 修改 `server/src/index.ts`，启动时调用 `prisma.$connect()`，失败时打印错误信息并退出；进程退出时调用 `prisma.$disconnect()`
- [x] 1.3 修改 `GET /api/health`，返回数据库连接状态（尝试 `SELECT 1` 或捕获错误）
- [x] 1.4 确保 `server/.env` 文件存在且 `DATABASE_URL` 已配置（若不存在则从 `.env.example` 复制提示）

## 2. 数据库迁移

- [x] 2.1 运行 `npx prisma db push` 将 schema 同步到 MySQL（生成初始表结构）
- [x] 2.2 运行 `npx prisma generate` 生成 Prisma Client 类型

## 3. 种子数据脚本

- [x] 3.1 创建 `server/prisma/seed.ts`，使用 `PrismaClient` 插入 15 个默认分类（upsert by name），每个分类含 `name` + `color`
- [x] 3.2 在 `seed.ts` 中插入 20+ 条示例商品，覆盖 expired/critical/warning/caution/safe 五种状态，upsert by name+expiryDate
- [x] 3.3 在 `server/package.json` 中添加 `"prisma": { "seed": "tsx prisma/seed.ts" }` 配置
- [x] 3.4 运行 `npx prisma db seed` 验证种子数据插入成功

## 4. Zod 校验中间件

- [x] 4.1 创建 `server/src/middleware/validate.ts`，实现通用 `validate(schema)` 中间件工厂，校验 `req.body`，失败返回 400 + 字段级错误详情
- [x] 4.2 检查并完善 `server/src/validators/product.ts` 中的 Zod schema（含 name 长度、日期前后关系、reminderDays 格式）
- [x] 4.3 在 `server/src/validators/` 中新增 `category.ts`，定义分类创建/更新的 Zod schema（name 1-50 字符，color 可选 hex 格式）

## 5. 商品 API 实现

- [x] 5.1 重写 `GET /api/products` — 支持 search/category/status/sort/order/page/pageSize 查询参数，返回分页数据 + statistics
- [x] 5.2 重写 `GET /api/products/:id` — 按 ID 查询单商品，不存在返回 404
- [x] 5.3 重写 `POST /api/products` — 接入 `validate(productCreateSchema)` 中间件，插入新商品
- [x] 5.4 重写 `PUT /api/products/:id` — 接入校验中间件，更新已有商品，不存在返回 404
- [x] 5.5 重写 `DELETE /api/products/:id` — 删除商品，不存在返回 404
- [x] 5.6 重写 `GET /api/reminders/upcoming` — 查询 reminderDays 匹配剩余天数的商品，排除已过期

## 6. 分类 API 实现

- [x] 6.1 重写 `GET /api/categories` — 按 name 升序返回所有分类
- [x] 6.2 重写 `POST /api/categories` — 接入 `validate(categoryCreateSchema)` 中间件，插入分类，重名返回 409
- [x] 6.3 重写 `PUT /api/categories/:id/color` — 更新分类颜色
- [x] 6.4 重写 `DELETE /api/categories/:id` — 删除分类同时将关联商品的 category 字段置空

## 7. 偏好 API 实现

- [x] 7.1 重写 `GET /api/preferences/:key` — 查询偏好，不存在返回 `{ value: null }`
- [x] 7.2 重写 `PUT /api/preferences/:key` — upsert 偏好值

## 8. 定时提醒任务

- [x] 8.1 在 `server/src/index.ts` 中引入 `node-cron`，按 `REMINDER_CRON` 表达式注册定时任务
- [x] 8.2 定时任务查询逻辑：计算每个商品剩余天数，匹配 `reminderDays` 中任一值，排除已过期商品
- [x] 8.3 匹配结果输出日志（商品名、到期日、剩余天数），无匹配时输出"无即将到期商品"

## 9. 前端 Store 接入 API

- [x] 9.1 修改 `client/src/stores/product.ts` 的 `fetchProducts()`，取消 TODO 注释，调用 `getProducts()` API，处理 loading/error 状态
- [x] 9.2 在 `client/src/stores/` 中新增或完善分类 store（如 `category.ts`），调用分类 API
- [x] 9.3 验证前端页面可正常加载数据（商品列表、分类管理）

## 10. 端到端验证

- [x] 10.1 执行 `npm run dev`，确认前后端同时启动且无报错
- [x] 10.2 验证商品列表页展示种子数据且状态筛选/搜索/分页正常
- [x] 10.3 验证分类管理页展示 15 个默认分类
- [x] 10.4 验证商品添加/编辑/删除流程完整可用
