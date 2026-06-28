# product-api — 商品 API

## 新增需求

### 需求：支持分页、搜索和筛选的商品列表
系统必须支持 `GET /api/products`，接受查询参数 `search`、`category`、`status`、`sort`、`order`、`page`、`pageSize`，返回带统计信息的分页结果。

#### 场景：默认按过期日期升序排列
- **当** 调用 `GET /api/products` 且未传参数时
- **则** 商品必须按 `expiryDate` 升序返回，已过期商品排在最前

#### 场景：按名称搜索
- **当** 调用 `GET /api/products?search=牛奶` 时
- **则** 仅返回 `name` 或 `notes` 包含"牛奶"（忽略大小写）的商品

#### 场景：按分类筛选
- **当** 调用 `GET /api/products?category=乳制品` 时
- **则** 仅返回 `category` 等于"乳制品"的商品

#### 场景：按过期状态筛选
- **当** 调用 `GET /api/products?status=expired` 时
- **则** 仅返回 `expiryDate` 早于今天的商品

#### 场景：分页
- **当** 调用 `GET /api/products?page=2&pageSize=12` 时
- **则** 响应必须包含 12 条数据、`total` 总数、`totalPages` 总页数和统计信息

### 需求：按 ID 获取单个商品
系统必须通过 `GET /api/products/:id` 返回单个商品。

#### 场景：商品存在
- **当** 调用 `GET /api/products/1` 且 id=1 的商品存在时
- **则** 响应必须包含该商品数据

#### 场景：商品不存在
- **当** 调用 `GET /api/products/999` 且 id=999 的商品不存在时
- **则** 响应必须为 `{ success: false, error: { code: "NOT_FOUND", message: "商品不存在" } }`，HTTP 状态码 404

### 需求：校验后创建商品
系统必须接受 `POST /api/products`，校验 JSON 请求体后插入新商品。

#### 场景：输入合法
- **当** 提交包含所有必填字段的合法商品数据时
- **则** 商品必须被插入并返回，HTTP 状态码 201

#### 场景：缺少必填字段
- **当** 提交的商品数据缺少 `name` 字段时
- **则** 响应必须为校验错误，HTTP 状态码 400

### 需求：更新商品
系统必须接受 `PUT /api/products/:id` 并更新已有商品的字段。

#### 场景：更新成功
- **当** 对已有商品提交合法更新数据时
- **则** 数据库中的商品必须被更新并返回更新后的记录

### 需求：删除商品
系统必须接受 `DELETE /api/products/:id` 并删除该商品。

#### 场景：删除成功
- **当** 调用 `DELETE /api/products/1` 且商品存在时
- **则** 商品必须被删除并返回 `{ success: true }`

### 需求：即将到期提醒
系统必须通过 `GET /api/reminders/upcoming` 返回 `reminderDays` 中包含与剩余到期天数匹配值的商品。

#### 场景：商品提醒天数匹配
- **当** 调用 `GET /api/reminders/upcoming` 时
- **则** 剩余天数与 `reminderDays` 中任一数值匹配的商品必须被返回，已过期商品排除在外
