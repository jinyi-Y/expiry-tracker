# db-connection — 数据库连接管理

## 新增需求

### 需求：Prisma Client 单例
系统必须从 `server/src/lib/prisma.ts` 导出单一 PrismaClient 实例，供所有路由模块导入使用。

#### 场景：多个路由共享同一实例
- **当** 服务器启动且多个路由文件导入 `prisma` 时
- **则** 所有导入必须引用同一个 PrismaClient 实例

#### 场景：启动时数据库连接失败
- **当** 服务器启动时数据库不可达
- **则** 服务器必须输出明确的错误信息并以退出码 1 退出

### 需求：数据库健康检查
系统必须响应 `GET /api/health` 并返回数据库连接状态。

#### 场景：数据库可达
- **当** 调用 `GET /api/health` 且数据库已连接
- **则** 响应必须包含 `{ status: "ok", db: "connected" }`

#### 场景：数据库不可达
- **当** 调用 `GET /api/health` 且数据库已断开
- **则** 响应必须包含 `{ status: "error", db: "disconnected" }`
