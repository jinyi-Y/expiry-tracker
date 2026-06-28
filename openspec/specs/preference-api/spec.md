# preference-api — 偏好 API

## 新增需求

### 需求：根据 key 获取偏好
系统必须通过 `GET /api/preferences/:key` 返回偏好值。

#### 场景：偏好存在
- **当** 调用 `GET /api/preferences/theme` 且该 key 存在时
- **则** 响应必须包含已存储的值

#### 场景：偏好不存在
- **当** 调用 `GET /api/preferences/theme` 且该 key 不存在时
- **则** 响应必须包含 `{ value: null }`，HTTP 状态码 200

### 需求：保存偏好
系统必须通过 `PUT /api/preferences/:key` 以 `{ "value": "..." }` 格式 upsert 偏好。

#### 场景：新建偏好
- **当** 首次调用 `PUT /api/preferences/theme` 并传入 `{ "value": "dark" }` 时
- **则** 必须创建新的偏好记录

#### 场景：更新已有偏好
- **当** 调用 `PUT /api/preferences/theme` 并传入 `{ "value": "light" }` 且该 key 已存在时
- **则** 已有的偏好值必须被更新
