# 设计文档：过期状态文案修复 + 分类数量固定

**日期**: 2026-06-28
**状态**: 待实施

---

## 背景

两个独立的 UI 逻辑缺陷：

1. **过期状态文案错误**：商品卡片中，`critical`（3 天内到期）状态的产品，当剩余天数为 0（今天到期）时，剩余天数区域错误地显示红色"已过期"文字。实际上产品尚未过期，只是处于紧急状态。
2. **分类数量联动错误**：筛选栏中分类标签后面的数量和"全部"标签的数量会随当前筛选条件变化。正确的行为是：数量仅随搜索关键词更新，不受分类/状态筛选影响。

---

## 设计

### 改动 1：过期状态文案修复

**文件**: `client/src/components/ProductCard.vue`

**问题根因**：第 30-34 行使用 `remainingDays <= 0` 判断是否显示"已过期"文案。当天到期的产品 `remainingDays === 0`，状态为 `critical`（红色），但条件 `0 <= 0` 为 `true`，导致红色字体显示"已过期"——产品还没过期却标注为已过期。

**修复**：将判断条件从 `remainingDays <= 0` 改为 `isExpired`（`status === 'expired'`）。该变量已在第 78 行定义，复用即可。

```diff
  <span class="product-card__days" :style="{ color: statusColor }">
-   {{ remainingDays <= 0 ? '已过期' : remainingDays }}
+   {{ isExpired ? '已过期' : remainingDays }}
  </span>
  <span class="product-card__days-unit" :style="{ color: statusColor }">
-   {{ remainingDays <= 0 ? '' : '天' }}
+   {{ isExpired ? '' : '天' }}
  </span>
```

**效果对照**：

| 产品状态 | remainingDays | isExpired | 修复前 | 修复后 |
|----------|:---:|:---:|--------|--------|
| expired（已过期 1 天） | -1 | true | 灰色"已过期" | 灰色"已过期"（不变） |
| critical（今天到期） | 0 | false | **红色"已过期"** ❌ | 红色"0天" ✅ |
| critical（3 天内到期） | 3 | false | 红色"3天" | 红色"3天"（不变） |
| warning（7 天内到期） | 7 | false | 橙色"7天" | 橙色"7天"（不变） |

> `EXPIRY_STATUS_MAP` 颜色配置、`getExpiryStatus()` 阈值均无需修改。

---

### 改动 2：分类数量仅随搜索更新

**文件**: `server/src/routes/products.ts`

**问题根因**：统计查询（分类计数 `groupBy` 和 5 个状态计数）使用了 `baseWhere` 条件，其中包含了当前 `category` 筛选。`totalCount` 也使用了全量筛选后的 `total` 值。导致切换分类或状态筛选时，所有标签数量联动变化。

**修复**：为统计查询（仅 UI 标签数量展示）创建独立的 `statsWhere`，只包含搜索条件，不包含 `category` 和 `status` 筛选。

```diff
- // 基础筛选条件（不含状态，供统计复用）
- const baseWhere: any = {}
+ // 统计筛选条件（仅搜索，供 UI 标签数量展示，不受分类/状态筛选影响）
+ const statsWhere: any = {}
  if (search) {
-   baseWhere.OR = [
+   statsWhere.OR = [
      { name: { contains: search } },
      { notes: { contains: search } },
    ]
  }
- if (category) {
-   baseWhere.category = category
- }

- // 合并条件的辅助函数
- const withBase = (extra: any) => ({ ...baseWhere, ...extra })
+ // 统计条件合并
+ const withStats = (extra: any) => ({ ...statsWhere, ...extra })
```

统计查询中的 `withBase` 全部替换为 `withStats`，分类 `groupBy` 增加 `statsWhere`：

```diff
  // 分类统计（仅受搜索影响）
  prisma.product.groupBy({
    by: ['category'],
+   where: statsWhere,
    _count: { id: true },
    orderBy: { category: 'asc' },
  }),
  // 各状态计数 — withBase → withStats（共 5 处）
- prisma.product.count({ where: withBase({ expiryDate: { lt: now } }) }),
+ prisma.product.count({ where: withStats({ expiryDate: { lt: now } }) }),
  // critical / warning / caution / safe 同理替换

  // totalCount 改用统计口径
+ const totalCount = expiredCount + criticalCount + warningCount + cautionCount + safeCount

  statistics: {
-   totalCount: total,
+   totalCount,
    categoryCounts,
    expiryFilterCounts: {
-     all: expiredCount + criticalCount + warningCount + cautionCount + safeCount,
+     all: totalCount,
      ...
    },
  },
```

> `total` 变量（分页用）仍使用完整筛选条件 `where`，分页行为不受影响。

**效果对照**：

| 用户操作 | 修复前 | 修复后 |
|----------|--------|--------|
| 输入搜索关键词 | 数量联动更新 | 数量联动更新（不变） |
| 选择分类"食品" | 全部数量变为食品数量 | 全部数量保持总数不变 ✅ |
| 选择状态"已过期" | 分类数量变为已过期商品分类分布 | 分类数量保持总数分布不变 ✅ |

---

## 影响范围

| 文件 | 行数 | 说明 |
|------|:----:|------|
| `client/src/components/ProductCard.vue` | 2 行 | `remainingDays <= 0` → `isExpired` |
| `server/src/routes/products.ts` | ~15 行 | `baseWhere` → `statsWhere`，groupBy 加 where，totalCount 来源调整 |

两个改动正交，互不依赖，可独立实施和验证。不涉及数据库变更、API 接口变更、类型变更。

---

## 测试要点

### 改动 1
- [ ] 已过期产品（过期 1 天以上）：卡片显示灰色"已过期"
- [ ] 今天到期产品（remaining=0）：卡片显示红色"0天"，不显示"已过期"
- [ ] 3 天内到期产品：卡片显示红色"1天"/"2天"/"3天"
- [ ] 剩余天数旁始终显示"天"（已过期产品除外）

### 改动 2
- [ ] 页面首次加载：分类标签和状态下拉数量为正确总数
- [ ] 输入搜索关键词：数量随搜索结果联动更新
- [ ] 选择分类筛选：分类标签数量不变
- [ ] 选择状态筛选：分类标签数量不变
- [ ] 分页功能正常（总数、页码基于完整筛选条件）
