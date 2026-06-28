# 过期状态文案修复 + 分类数量固定 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复商品卡片中 `critical` 状态产品错误显示"已过期"文案，以及分类数量随筛选联动变化的问题。

**Architecture:** 两个独立改动——前端 ProductCard 将"已过期"判断条件从 `remainingDays <= 0` 改为 `isExpired`（`status === 'expired'`）；后端统计查询改为只受 `search` 影响的 `statsWhere`，不再受 `category`/`status` 筛选干扰。

**Tech Stack:** Vue 3 + TypeScript + Element Plus (前端) / Express + Prisma + MySQL (后端)

## Global Constraints

- 不修改 `EXPIRY_STATUS_MAP` 颜色配置
- 不修改 `getExpiryStatus()` 阈值逻辑
- 不修改 API 响应结构
- 不涉及数据库变更
- 分页 `total` 仍使用完整筛选条件

---

### Task 1: 修复商品卡片"已过期"文案判断条件

**Files:**
- Modify: `client/src/components/ProductCard.vue:30-34`

**Interfaces:**
- Consumes: `isExpired` 计算属性（同文件第 78 行，已存在，值为 `status.value === 'expired'`）
- Produces: 无新接口，仅修正模板内条件表达式

- [ ] **Step 1: 修改模板中的判断条件**

打开 `client/src/components/ProductCard.vue`，定位第 30-34 行：

```vue
        <span class="product-card__days" :style="{ color: statusColor }">
          {{ remainingDays <= 0 ? '已过期' : remainingDays }}
        </span>
        <span class="product-card__days-unit" :style="{ color: statusColor }">
          {{ remainingDays <= 0 ? '' : '天' }}
        </span>
```

将两处 `remainingDays <= 0` 替换为 `isExpired`：

```vue
        <span class="product-card__days" :style="{ color: statusColor }">
          {{ isExpired ? '已过期' : remainingDays }}
        </span>
        <span class="product-card__days-unit" :style="{ color: statusColor }">
          {{ isExpired ? '' : '天' }}
        </span>
```

- [ ] **Step 2: 验证 — 启动开发服务器并检查卡片显示**

```bash
npm run dev
```

打开浏览器 `http://localhost:5173/products`，检查以下场景：

| 检查项 | 期望结果 |
|--------|----------|
| 已过期 1 天以上的产品卡片 | 灰色显示"已过期"，无"天"字 |
| 今天到期的产品卡片（remaining=0） | **红色显示"0天"**（而非"已过期"） |
| 3 天内到期的产品卡片 | 红色显示"1天"/"2天"/"3天" |
| 7 天以上到期的产品卡片 | 正常显示天数和"天"字 |

- [ ] **Step 3: 提交**

```bash
git add client/src/components/ProductCard.vue
git commit -m "fix: ProductCard 使用 isExpired 判断'已过期'文案，避免 critical 状态误显示"
```

---

### Task 2: 修复分类数量随筛选联动

**Files:**
- Modify: `server/src/routes/products.ts:81-170`

**Interfaces:**
- Consumes: 无（独立于 Task 1）
- Produces: `statistics.totalCount` 改为统计口径总和；`statistics.categoryCounts` 仅受搜索影响；`statistics.expiryFilterCounts.*` 仅受搜索影响

- [ ] **Step 1: 创建 `statsWhere` 并移除 category 条件**

定位 `server/src/routes/products.ts` 第 81-94 行，将 `baseWhere` 重构为 `statsWhere`（仅搜索条件）：

```typescript
    // 基础筛选条件（不含状态，供统计复用）
    const baseWhere: any = {}
    if (search) {
      baseWhere.OR = [
        { name: { contains: search } },
        { notes: { contains: search } },
      ]
    }
    if (category) {
      baseWhere.category = category
    }

    // 合并条件的辅助函数
    const withBase = (extra: any) => ({ ...baseWhere, ...extra })
```

替换为：

```typescript
    // 统计筛选条件（仅搜索，供 UI 标签数量展示，不受分类/状态筛选影响）
    const statsWhere: any = {}
    if (search) {
      statsWhere.OR = [
        { name: { contains: search } },
        { notes: { contains: search } },
      ]
    }

    // 统计条件合并
    const withStats = (extra: any) => ({ ...statsWhere, ...extra })
```

- [ ] **Step 2: 替换 5 处状态计数中的 `withBase` → `withStats`**

定位第 112-140 行的 5 个 `prisma.product.count` 调用，将 `withBase` 替换为 `withStats`：

```typescript
      // expired
      prisma.product.count({ where: withStats({ expiryDate: { lt: now } }) }),
      // critical
      prisma.product.count({
        where: withStats({
          expiryDate: { gte: now, lte: dayjs().add(3, 'day').toDate() },
        }),
      }),
      // warning
      prisma.product.count({
        where: withStats({
          expiryDate: {
            gt: dayjs().add(3, 'day').toDate(),
            lte: dayjs().add(7, 'day').toDate(),
          },
        }),
      }),
      // caution
      prisma.product.count({
        where: withStats({
          expiryDate: {
            gt: dayjs().add(7, 'day').toDate(),
            lte: dayjs().add(30, 'day').toDate(),
          },
        }),
      }),
      // safe
      prisma.product.count({
        where: withStats({ expiryDate: { gt: dayjs().add(30, 'day').toDate() } }),
      }),
```

- [ ] **Step 3: 给分类 groupBy 添加 statsWhere 筛选**

定位第 106-110 行，添加 `where: statsWhere`：

```typescript
      prisma.product.groupBy({
        by: ['category'],
        where: statsWhere,
        _count: { id: true },
        orderBy: { category: 'asc' },
      }),
```

- [ ] **Step 4: totalCount 改为统计口径总和**

在解构 `statusCounts` 之后（第 150 行附近），新增 `totalCount` 变量：

```typescript
    const [expiredCount, criticalCount, warningCount, cautionCount, safeCount] = statusCounts as number[]
    const totalCount = expiredCount + criticalCount + warningCount + cautionCount + safeCount
```

然后在第 159-170 行的 `statistics` 块中修改两处：

```typescript
      statistics: {
        totalCount,
        categoryCounts,
        expiryFilterCounts: {
          all: totalCount,
          expired: expiredCount,
          critical: criticalCount,
          warning: warningCount,
          caution: cautionCount,
          safe: safeCount,
        },
      },
```

- [ ] **Step 5: 验证 — 重启服务端并检查 API 响应**

```bash
npm run dev:server
```

用 curl 测试（假设有若干商品数据，其中包含不同分类和过期状态）：

**测试 A：分类筛选不改变统计数量**

```bash
# 无筛选 — 记录 totalCount 和 categoryCounts
curl -s "http://localhost:3000/api/products?pageSize=2" | node -e "process.stdin.on('data',d=>{const j=JSON.parse(d);console.log('totalCount:',j.statistics.totalCount);console.log('categoryCounts:',JSON.stringify(j.statistics.categoryCounts));console.log('total(pagination):',j.total)})"

# 选择分类筛选 — totalCount 和 categoryCounts 应与无筛选时相同
curl -s "http://localhost:3000/api/products?category=食品&pageSize=2" | node -e "process.stdin.on('data',d=>{const j=JSON.parse(d);console.log('totalCount:',j.statistics.totalCount);console.log('categoryCounts:',JSON.stringify(j.statistics.categoryCounts));console.log('total(pagination):',j.total)})"
```

**期望**：两次请求的 `totalCount` 和 `categoryCounts` **完全相同**。分页 `total` 在第二次请求中变小（仅食品分类）。

**测试 B：搜索关键词联动更新统计**

```bash
curl -s "http://localhost:3000/api/products?search=苹果" | node -e "process.stdin.on('data',d=>{const j=JSON.parse(d);console.log('totalCount:',j.statistics.totalCount);console.log('categoryCounts:',JSON.stringify(j.statistics.categoryCounts))})"
```

**期望**：`totalCount` 和 `categoryCounts` 仅包含匹配"苹果"的商品。

- [ ] **Step 6: 前端集成验证 — 启动全栈并在浏览器中测试**

```bash
npm run dev
```

打开 `http://localhost:5173/products`，执行以下操作并观察：

| 操作 | 期望 |
|------|------|
| 页面首次加载 | 分类标签数量为正确总数，状态下拉数量为正确总数 |
| 输入搜索关键词 | 分类标签数量和状态下拉数量随搜索结果联动更新 |
| 点击某个分类标签 | 分类标签数量**不变**（全部仍显示总数） |
| 选择状态下拉 | 分类标签数量**不变** |
| 翻页 | 分页正常工作（总页数基于当前筛选条件） |

- [ ] **Step 7: 提交**

```bash
git add server/src/routes/products.ts
git commit -m "fix: 统计数量仅受搜索影响，不受分类/状态筛选联动"
```

---

## 验收检查清单

- [ ] `critical` 状态（今天到期）卡片显示红色"0天"，不显示"已过期"
- [ ] `expired` 状态卡片显示灰色"已过期"
- [ ] 非过期卡片始终显示"天"字单位
- [ ] 分类筛选不改变分类标签和状态下拉的数量
- [ ] 状态筛选不改变分类标签和状态下拉的数量
- [ ] 搜索关键词联动更新所有数量
- [ ] 分页功能正常
