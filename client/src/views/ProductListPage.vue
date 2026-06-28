<template>
  <div class="product-list-page">
    <AppNavbar />

    <div class="page-container">
      <!-- 搜索筛选区（含分类数量 + 日期状态数量） -->
      <SearchFilter
        v-model:search="query.search"
        :category="query.category"
        :status="query.status"
        :categories="categoryOptionsWithCounts"
        :statusCounts="statusCounts"
        @update:category="onCategoryChange"
        @update:status="onStatusChange"
        @update:search="onSearchChange"
      />

      <!-- 加载状态 -->
      <div v-if="store.loading" class="product-list-page__loading">
        <el-skeleton :rows="2" animated />
      </div>

      <!-- 错误状态 -->
      <el-alert
        v-else-if="store.error"
        :title="store.error"
        type="error"
        show-icon
        closable
        @close="store.error = null"
        style="margin-top: var(--gap-md)"
      />

      <!-- 商品网格 -->
      <div v-else class="product-list-page__grid">
        <el-empty
          v-if="store.products.length === 0"
          description="暂无商品，点击下方按钮添加"
          :image-size="120"
          style="grid-column: 1 / -1; padding: 40px 0;"
        />
        <ProductCard
          v-for="product in store.products"
          :key="product.id"
          :product="product"
          :categoryColor="getCategoryColor(product.category)"
          @click="goDetail(product.id)"
        />
      </div>

      <!-- 分页 -->
      <div v-if="store.totalPages > 1" class="product-list-page__pagination">
        <el-pagination
          v-model:current-page="store.page"
          :page-size="store.pageSize"
          :total="store.total"
          layout="prev, pager, next"
          @current-change="onPageChange"
        />
      </div>
    </div>

    <!-- 浮动添加按钮 -->
    <FloatingAddButton @click="$router.push('/products/add')" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '@/stores/product'
import { useCategoryStore } from '@/stores/category'
import AppNavbar from '@/components/AppNavbar.vue'
import SearchFilter from '@/components/SearchFilter.vue'
import ProductCard from '@/components/ProductCard.vue'
import FloatingAddButton from '@/components/FloatingAddButton.vue'

const router = useRouter()
const store = useProductStore()
const categoryStore = useCategoryStore()

const query = store.query

// 分类选项（含数量）：从 statistics.categoryCounts 取数量
const categoryOptionsWithCounts = computed(() => {
  const counts = store.statistics?.categoryCounts ?? {}
  const options = [
    { label: '全部', value: '', count: store.statistics?.totalCount ?? 0 },
  ]
  for (const cat of categoryStore.categories) {
    options.push({
      label: cat.name,
      value: cat.name,
      count: counts[cat.name] ?? 0,
    })
  }
  return options
})

// 日期状态选项数量（随分类筛选联动）
const statusCounts = computed(() => {
  const c = store.statistics?.expiryFilterCounts
  return {
    all: c?.all ?? 0,
    expired: c?.expired ?? 0,
    critical: c?.critical ?? 0,
    warning: c?.warning ?? 0,
    caution: c?.caution ?? 0,
    safe: c?.safe ?? 0,
  }
})

// 搜索防抖
let searchTimer: ReturnType<typeof setTimeout> | null = null

function getCategoryColor(categoryName: string): string {
  const cat = categoryStore.categories.find((c) => c.name === categoryName)
  return cat?.color ?? '#4CAF50'
}

function onCategoryChange(val: string) {
  store.setQuery({ category: val })
  store.fetchProducts()
}

function onStatusChange(val: string) {
  store.setQuery({ status: val })
  store.fetchProducts()
}

function onSearchChange(val: string) {
  store.setQuery({ search: val })
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => store.fetchProducts(), 300)
}

function onPageChange(p: number) {
  store.setPage(p)
  store.fetchProducts()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function goDetail(id: number) {
  router.push(`/products/${id}`)
}

onMounted(() => {
  store.fetchProducts()
  categoryStore.fetchCategories()
})
</script>

<style scoped>
.product-list-page__loading {
  margin-top: var(--gap-md);
}

.product-list-page__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--gap-md);
  margin-top: var(--gap-md);
}

@media (max-width: 1400px) {
  .product-list-page__grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 1200px) {
  .product-list-page__grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 600px) {
  .product-list-page__grid { grid-template-columns: 1fr; }
}

.product-list-page__pagination {
  display: flex;
  justify-content: center;
  margin-top: var(--gap-lg);
}
</style>
