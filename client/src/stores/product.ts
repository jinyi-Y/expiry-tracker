import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Product, ProductQuery, ExpiryStatus } from '@/types'
import { EXPIRY_STATUS_MAP } from '@/types'
import { getProducts } from '@/api/products'
import dayjs from 'dayjs'

export const useProductStore = defineStore('product', () => {
  // ===========================
  // State
  // ===========================
  const products = ref<Product[]>([])
  const total = ref(0)
  const totalPages = ref(0)
  const page = ref(1)
  const pageSize = ref(12)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 统计信息
  const statistics = ref<{
    totalCount: number
    categoryCounts: Record<string, number>
    expiryFilterCounts: Record<string, number>
  } | null>(null)

  const query = ref<ProductQuery>({
    search: '',
    category: '',
    status: 'all',
    sort: 'expiryDate',
    order: 'asc',
  })

  // ===========================
  // Getters — 过期状态计算
  // ===========================
  function getExpiryStatus(product: Product): ExpiryStatus {
    const now = dayjs()
    const expiry = dayjs(product.expiryDate)
    const remaining = expiry.diff(now, 'day')

    if (remaining < 0) return 'expired'
    if (remaining <= 3) return 'critical'
    if (remaining <= 7) return 'warning'
    if (remaining <= 30) return 'caution'
    return 'safe'
  }

  function getRemainingDays(product: Product): number {
    return dayjs(product.expiryDate).diff(dayjs(), 'day')
  }

  // ===========================
  // Actions
  // ===========================
  async function fetchProducts() {
    loading.value = true
    error.value = null
    try {
      const res = await getProducts({
        ...query.value,
        page: page.value,
        pageSize: pageSize.value,
      })
      products.value = res.data.data
      total.value = res.data.total
      totalPages.value = res.data.totalPages
      if (res.data.statistics) {
        statistics.value = res.data.statistics
      }
    } catch (err: any) {
      error.value = err.response?.data?.error?.message || '获取商品列表失败'
      console.error('[productStore] 获取商品列表失败:', err)
    } finally {
      loading.value = false
    }
  }

  function setQuery(q: Partial<ProductQuery>) {
    Object.assign(query.value, q)
    page.value = 1 // 筛选条件变化时回到第一页
  }

  function setPage(p: number) {
    page.value = p
  }

  return {
    // state
    products,
    total,
    totalPages,
    page,
    pageSize,
    loading,
    error,
    statistics,
    query,
    // getters
    getExpiryStatus,
    getRemainingDays,
    // actions
    fetchProducts,
    setQuery,
    setPage,
  }
})
