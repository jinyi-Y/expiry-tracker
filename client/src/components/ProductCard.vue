<template>
  <div class="product-card" @click="$emit('click', product)">
    <!-- 顶部 6px 色条 -->
    <div
      class="product-card__bar"
      :style="{ backgroundColor: isExpired ? '#9E9E9E' : categoryColor }"
    ></div>

    <!-- 主体 -->
    <div class="product-card__body">
      <!-- 状态图标 + 名称 -->
      <div class="product-card__header">
        <span class="product-card__icon">{{ statusIcon }}</span>
        <span class="product-card__name" :title="product.name">{{ product.name }}</span>
      </div>

      <!-- 分类药丸标签 -->
      <div class="product-card__category-wrap">
        <span
          v-if="product.category"
          class="product-card__category"
          :style="{ backgroundColor: categoryColor + '30', color: categoryColor }"
        >
          {{ product.category }}
        </span>
      </div>

      <!-- 剩余天数 + 状态文字 -->
      <div class="product-card__days-row">
        <span class="product-card__days" :style="{ color: statusColor }">
          {{ remainingDays <= 0 ? '已过期' : remainingDays }}
        </span>
        <span class="product-card__days-unit" :style="{ color: statusColor }">
          {{ remainingDays <= 0 ? '' : '天' }}
        </span>
        <span class="product-card__status-text" :style="{ color: statusColor }">
          {{ statusLabel }}
        </span>
      </div>

      <!-- 进度条 -->
      <div class="product-card__progress">
        <div
          class="product-card__progress-fill"
          :style="{ width: progressPercent + '%', backgroundColor: statusColor }"
        ></div>
      </div>

      <!-- 过期日期 -->
      <div class="product-card__date">
        <span class="product-card__date-icon">📅</span>
        <span>{{ formattedExpiry }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/types'
import { EXPIRY_STATUS_MAP } from '@/types'
import { useProductStore } from '@/stores/product'
import dayjs from 'dayjs'

const props = defineProps<{
  product: Product
  categoryColor: string
}>()

defineEmits<{
  click: [product: Product]
}>()

const store = useProductStore()
const status = computed(() => store.getExpiryStatus(props.product))
const remainingDays = computed(() => store.getRemainingDays(props.product))
const statusInfo = computed(() => EXPIRY_STATUS_MAP[status.value])
const isExpired = computed(() => status.value === 'expired')
const statusColor = computed(() => statusInfo.value.color)
const statusLabel = computed(() => statusInfo.value.label)

const statusIcon = computed(() => {
  const map: Record<string, string> = {
    expired: '⚠️',
    critical: '🔴',
    warning: '🟠',
    caution: '🟡',
    safe: '🟢',
  }
  return map[status.value] || '📦'
})

const progressPercent = computed(() => {
  const total = props.product.shelfLifeDays
  if (total <= 0) return 100
  const elapsed = total - remainingDays.value
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)))
})

const formattedExpiry = computed(() => {
  return dayjs(props.product.expiryDate).format('YYYY-MM-DD')
})
</script>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  overflow: hidden;
  height: 220px;
}
.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

/* 顶部色条 */
.product-card__bar {
  height: 6px;
  width: 100%;
  flex-shrink: 0;
}

/* 主体内容 */
.product-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px 14px 14px;
  gap: 6px;
  min-height: 0;
}

/* 图标 + 名称 */
.product-card__header {
  display: flex;
  align-items: center;
  gap: 6px;
}
.product-card__icon {
  font-size: 18px;
  flex-shrink: 0;
}
.product-card__name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 分类 */
.product-card__category-wrap {
  min-height: 20px;
}
.product-card__category {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}

/* 剩余天数 */
.product-card__days-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
}
.product-card__days {
  font-size: 28px;
  font-weight: 800;
  line-height: 1;
}
.product-card__days-unit {
  font-size: 13px;
  font-weight: 600;
}
.product-card__status-text {
  font-size: 12px;
  margin-left: 4px;
}

/* 进度条 */
.product-card__progress {
  height: 4px;
  background: var(--border-color);
  border-radius: 2px;
  overflow: hidden;
}
.product-card__progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.4s ease;
}

/* 日期 */
.product-card__date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: auto;
}
.product-card__date-icon {
  font-size: 13px;
}
</style>
