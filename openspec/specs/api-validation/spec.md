# api-validation — API 校验

## 新增需求

### 需求：Zod 校验中间件
系统必须提供 `validate(schema)` 中间件工厂函数，将 Zod schema 应用于 `req.body`，校验失败时返回 400。

#### 场景：校验通过
- **当** 请求体符合 Zod schema 时
- **则** 请求必须继续传递给路由处理函数

#### 场景：校验失败
- **当** 请求体不符合 Zod schema 时
- **则** 响应必须为 HTTP 400，内容为 `{ success: false, error: { code: "VALIDATION_ERROR", message: "<字段级错误详情>" } }`

### 需求：商品创建 schema
系统必须按 Zod schema 校验 POST /api/products 请求，要求 `name`（1-50 字符）、`productionDate`（不晚于今天）、`expiryDate`（晚于 productionDate）以及可选字段。

#### 场景：名称过长
- **当** 提交的 `name` 超过 50 字符时
- **则** 必须返回校验错误，HTTP 状态码 400

#### 场景：生产日期在未来
- **当** 提交的 `productionDate` 晚于今天时
- **则** 必须返回校验错误，HTTP 状态码 400

### 需求：分类创建 schema
系统必须按 Zod schema 校验 POST /api/categories 请求，要求 `name`（1-50 字符）和可选的 `color`（十六进制格式）。

#### 场景：名称为空
- **当** 提交空 `name` 的分类时
- **则** 必须返回校验错误，HTTP 状态码 400
