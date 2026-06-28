<template>
  <div class="search-filter">
    <!-- 搜索框 -->
    <el-input
      v-model="searchText"
      placeholder="搜索商品名称或备注..."
      clearable
      :prefix-icon="'Search'"
      size="large"
    />

    <!-- 筛选行 -->
    <div class="search-filter__row">
      <!-- 左滚动按钮 -->
      <button
        v-show="canScrollLeft"
        class="search-filter__scroll-btn"
        @click="scrollCategories(-200)"
        title="向左滑动"
      >
        ‹
      </button>

      <!-- 分类标签 -->
      <div
        ref="categoriesRef"
        class="search-filter__categories"
        @scroll="checkScroll"
      >
        <span
          v-for="cat in categoryTabs"
          :key="cat.value"
          class="search-filter__tag"
          :class="{ 'search-filter__tag--active': selectedCategory === cat.value }"
          @click="$emit('update:category', cat.value)"
        >
          {{ cat.label }}
          <span class="search-filter__tag-count">{{ cat.count ?? 0 }}</span>
        </span>
      </div>

      <!-- 右滚动按钮 -->
      <button
        v-show="canScrollRight"
        class="search-filter__scroll-btn"
        @click="scrollCategories(200)"
        title="向右滑动"
      >
        ›
      </button>

      <!-- 日期状态下拉（带数量） -->
      <el-select
        :model-value="status"
        @update:model-value="$emit('update:status', $event)"
        placeholder="状态筛选"
        size="default"
        class="search-filter__select"
      >
        <el-option label="全部商品" :value="'all'">
          <span class="select-option">
            <span>全部商品</span>
            <span class="select-option__count">{{ safeStatusCounts.all }}</span>
          </span>
        </el-option>
        <el-option label="已过期" :value="'expired'">
          <span class="select-option">
            <span>已过期</span>
            <span class="select-option__count">{{ safeStatusCounts.expired }}</span>
          </span>
        </el-option>
        <el-option label="3天内过期" :value="'critical'">
          <span class="select-option">
            <span>3天内过期</span>
            <span class="select-option__count">{{ safeStatusCounts.critical }}</span>
          </span>
        </el-option>
        <el-option label="7天内过期" :value="'warning'">
          <span class="select-option">
            <span>7天内过期</span>
            <span class="select-option__count">{{ safeStatusCounts.warning }}</span>
          </span>
        </el-option>
        <el-option label="30天内过期" :value="'caution'">
          <span class="select-option">
            <span>30天内过期</span>
            <span class="select-option__count">{{ safeStatusCounts.caution }}</span>
          </span>
        </el-option>
        <el-option label="30天后过期" :value="'safe'">
          <span class="select-option">
            <span>30天后过期</span>
            <span class="select-option__count">{{ safeStatusCounts.safe }}</span>
          </span>
        </el-option>
      </el-select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'

interface CategoryOption {
  label: string
  value: string
  count?: number
}

interface StatusCounts {
  all: number
  expired: number
  critical: number
  warning: number
  caution: number
  safe: number
}

const props = defineProps<{
  search?: string
  category?: string
  status?: string
  categories?: CategoryOption[]
  statusCounts?: StatusCounts
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  'update:category': [value: string]
  'update:status': [value: string]
}>()

const searchText = computed({
  get: () => props.search ?? '',
  set: (v) => emit('update:search', v),
})
const selectedCategory = computed(() => props.category ?? '')

const categoryTabs = computed<CategoryOption[]>(() => {
  if (props.categories && props.categories.length > 0) return props.categories
  return [{ label: '全部', value: '', count: 0 }]
})

// 状态数量（默认值防止 undefined）
const safeStatusCounts = computed<StatusCounts>(() =>
  props.statusCounts ?? { all: 0, expired: 0, critical: 0, warning: 0, caution: 0, safe: 0 },
)

// 左右滚动
const categoriesRef = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)

function checkScroll() {
  const el = categoriesRef.value
  if (!el) return
  canScrollLeft.value = el.scrollLeft > 2
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}

function scrollCategories(delta: number) {
  categoriesRef.value?.scrollBy({ left: delta, behavior: 'smooth' })
}

watch(categoryTabs, () => nextTick(() => checkScroll()))
onMounted(() => {
  nextTick(() => checkScroll())
  window.addEventListener('resize', checkScroll)
})
onUnmounted(() => window.removeEventListener('resize', checkScroll))
</script>

<style scoped>
.search-filter {
  display: flex;
  flex-direction: column;
  gap: var(--gap-sm);
}

.search-filter__row {
  display: flex;
  align-items: center;
  gap: var(--gap-sm);
}

/* 滚动按钮 */
.search-filter__scroll-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, color 0.15s;
}
.search-filter__scroll-btn:hover {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}

/* 分类标签容器 */
.search-filter__categories {
  flex: 1;
  display: flex;
  gap: var(--gap-xs);
  overflow-x: auto;
  white-space: nowrap;
  padding: 4px 2px;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.search-filter__categories::-webkit-scrollbar {
  height: 0;
}

/* 标签（自定义，替代 el-tag） */
.search-filter__tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  cursor: pointer;
  user-select: none;
  flex-shrink: 0;
  transition: all 0.15s;
}
.search-filter__tag:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.search-filter__tag--active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}

.search-filter__tag-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 600;
  background: rgba(0, 0, 0, 0.08);
}
.search-filter__tag--active .search-filter__tag-count {
  background: rgba(255, 255, 255, 0.25);
}

/* 状态下拉 */
.search-filter__select {
  width: 160px;
  flex-shrink: 0;
  margin-left: var(--gap-sm);
}

.select-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
.select-option__count {
  color: var(--text-hint);
  font-size: 12px;
  margin-left: 12px;
}

@media (max-width: 900px) {
  .search-filter__row {
    flex-direction: column;
    align-items: stretch;
  }
  .search-filter__select {
    width: 100%;
    margin-left: 0;
  }
}
</style>
