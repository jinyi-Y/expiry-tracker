<template>
  <div class="detail-page">
    <AppNavbar />

    <div class="page-container" v-loading="loading">
      <!-- 页面标题 + 返回 -->
      <div class="page-header">
        <el-button circle :icon="'ArrowLeft'" @click="$router.back()" />
        <h2 class="page-title">商品详情</h2>
      </div>

      <!-- 状态横幅 -->
      <div
        class="detail-page__banner"
        :style="{ backgroundColor: statusColor }"
      >
        <span class="detail-page__banner-icon">{{ statusIcon }}</span>
        <div class="detail-page__banner-text">
          <span class="detail-page__banner-status">{{ statusLabel }}</span>
          <span class="detail-page__banner-days">
            {{ remainingDays <= 0 ? '已过期 ' + Math.abs(remainingDays) + ' 天' : '剩余 ' + remainingDays + ' 天' }}
          </span>
        </div>
      </div>

      <!-- 详情卡片 -->
      <el-card shadow="never" class="detail-page__info">
        <!-- 商品名 + 分类 -->
        <div class="detail-row">
          <span class="detail-label">商品名称</span>
          <span class="detail-value detail-value--name">{{ product.name }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">分类</span>
          <span class="detail-value">
            <el-tag v-if="product.category" size="small" :color="categoryColor" effect="dark">
              {{ product.category }}
            </el-tag>
            <span v-else>—</span>
          </span>
        </div>
        <div class="detail-row">
          <span class="detail-label">生产日期</span>
          <span class="detail-value">{{ formatDate(product.productionDate) }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">保质期至</span>
          <span class="detail-value">{{ formatDate(product.expiryDate) }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">保质期天数</span>
          <span class="detail-value">{{ product.shelfLifeDays }} 天</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">剩余天数</span>
          <span class="detail-value" :style="{ color: statusColor, fontWeight: 600 }">
            {{ remainingDays <= 0 ? '已过期 ' + Math.abs(remainingDays) + ' 天' : remainingDays + ' 天' }}
          </span>
        </div>
        <div class="detail-row">
          <span class="detail-label">提醒设置</span>
          <span class="detail-value">
            {{ formattedReminderDays }}
          </span>
        </div>
        <div class="detail-row" v-if="product.notes">
          <span class="detail-label">备注</span>
          <span class="detail-value">{{ product.notes }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">添加时间</span>
          <span class="detail-value">{{ formatDate(product.createdAt) }}</span>
        </div>
      </el-card>

      <!-- 工具栏 -->
      <div class="detail-page__actions">
        <el-button type="primary" size="large" @click="$router.push(`/products/${product.id}/edit`)">
          编辑
        </el-button>
        <el-button type="danger" size="large" @click="handleDelete">
          删除
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { EXPIRY_STATUS_MAP } from '@/types'
import type { Product } from '@/types'
import { getProductById, deleteProduct } from '@/api/products'
import { useProductStore } from '@/stores/product'
import { useCategoryStore } from '@/stores/category'
import dayjs from 'dayjs'
import AppNavbar from '@/components/AppNavbar.vue'

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const categoryStore = useCategoryStore()
const loading = ref(false)

const product = ref<Product>({
  id: 0,
  name: '',
  category: '',
  productionDate: '',
  expiryDate: '',
  shelfLifeDays: 0,
  reminderDays: '',
  notes: '',
  createdAt: '',
  updatedAt: '',
})

const remainingDays = computed(() => productStore.getRemainingDays(product.value))
const status = computed(() => productStore.getExpiryStatus(product.value))
const statusInfo = computed(() => EXPIRY_STATUS_MAP[status.value])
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

const categoryColor = computed(() => {
  const cat = categoryStore.categories.find((c) => c.name === product.value.category)
  return cat?.color ?? '#4CAF50'
})

const formattedReminderDays = computed(() => {
  if (!product.value.reminderDays) return '—'
  return `到期前 ${product.value.reminderDays} 天提醒`
})

function formatDate(d: string | Date | undefined): string {
  if (!d) return '—'
  return dayjs(d).format('YYYY-MM-DD')
}

async function loadProduct() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  try {
    const res = await getProductById(id)
    if (res.data.data) {
      product.value = res.data.data
    }
  } catch {
    ElMessage.error('加载商品信息失败')
  } finally {
    loading.value = false
  }
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？此操作不可恢复。', '删除确认', {
      confirmButtonText: '确认删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteProduct(product.value.id)
    ElMessage.success('删除成功')
    router.replace('/products')
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadProduct()
  categoryStore.fetchCategories()
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  gap: var(--gap-sm);
  margin-bottom: var(--gap-md);
}
.page-title {
  font-size: 20px;
  font-weight: 600;
}

.detail-page__banner {
  display: flex;
  align-items: center;
  gap: var(--gap-md);
  padding: var(--gap-lg);
  border-radius: var(--radius-md);
  margin-bottom: var(--gap-md);
}
.detail-page__banner-icon {
  font-size: 36px;
}
.detail-page__banner-text {
  display: flex;
  flex-direction: column;
  color: #fff;
}
.detail-page__banner-status {
  font-size: 18px;
  font-weight: 700;
}
.detail-page__banner-days {
  font-size: 14px;
  opacity: 0.9;
}

.detail-page__info {
  margin-bottom: var(--gap-md);
}

.detail-row {
  display: flex;
  align-items: flex-start;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
}
.detail-row:last-child {
  border-bottom: none;
}
.detail-label {
  width: 100px;
  flex-shrink: 0;
  font-size: 14px;
  color: var(--text-secondary);
}
.detail-value {
  flex: 1;
  font-size: 14px;
  color: var(--text-primary);
}
.detail-value--name {
  font-size: 16px;
  font-weight: 600;
}

.detail-page__actions {
  display: flex;
  gap: var(--gap-sm);
}
</style>
