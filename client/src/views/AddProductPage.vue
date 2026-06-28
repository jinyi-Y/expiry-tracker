<template>
  <div class="add-product-page">
    <AppNavbar />

    <div class="page-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <el-button circle :icon="'ArrowLeft'" @click="goBack" />
        <h2 class="page-title">添加商品</h2>
      </div>

      <!-- 表单 -->
      <el-card shadow="never">
        <el-form
          ref="formRef"
          :model="form"
          label-position="top"
        >
          <!-- 商品名称 -->
          <el-form-item label="商品名称" required>
            <el-input
              v-model="form.name"
              placeholder="请输入商品名称"
              maxlength="50"
              show-word-limit
            />
          </el-form-item>

          <!-- 分类 -->
          <el-form-item label="分类">
            <el-select v-model="form.category" placeholder="选择分类" clearable style="width: 100%">
              <el-option
                v-for="cat in categoryStore.categories"
                :key="cat.id"
                :label="cat.name"
                :value="cat.name"
              >
                <span class="category-option">
                  <span class="category-option__dot" :style="{ backgroundColor: cat.color }"></span>
                  {{ cat.name }}
                </span>
              </el-option>
            </el-select>
          </el-form-item>

          <!-- 生产日期 -->
          <el-form-item label="生产日期" required>
            <el-date-picker
              v-model="form.productionDate"
              type="date"
              placeholder="选择生产日期"
              style="width: 100%"
              :disabled-date="(d: Date) => d > new Date()"
            />
          </el-form-item>

          <!-- 保质期至 -->
          <el-form-item label="保质期至" required>
            <el-date-picker
              v-model="form.expiryDate"
              type="date"
              placeholder="选择过期日期"
              style="width: 100%"
              :disabled-date="(d: Date) => form.productionDate ? d < new Date(form.productionDate) : false"
            />
          </el-form-item>

          <!-- 保质期天数（自动计算） -->
          <el-form-item label="保质期天数">
            <el-input :model-value="shelfLifeText" readonly />
          </el-form-item>

          <!-- 提醒设置 -->
          <el-form-item label="提醒设置">
            <el-input v-model="form.reminderDays" placeholder="30,7,3,1" />
            <div class="form-hint">逗号分隔的天数，如 "30,7,3,1"</div>
          </el-form-item>

          <!-- 备注 -->
          <el-form-item label="备注">
            <el-input
              v-model="form.notes"
              type="textarea"
              :rows="3"
              placeholder="输入备注信息..."
              maxlength="500"
              show-word-limit
            />
          </el-form-item>

          <!-- 按钮区：取消 + 保存右对齐 -->
          <el-form-item>
            <div class="form-actions">
              <el-button @click="goBack">取消</el-button>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存商品
              </el-button>
            </div>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import { createProduct } from '@/api/products'
import { useCategoryStore } from '@/stores/category'
import AppNavbar from '@/components/AppNavbar.vue'

const router = useRouter()
const categoryStore = useCategoryStore()
const saving = ref(false)

const form = reactive({
  name: '',
  category: '',
  productionDate: '' as Date | string,
  expiryDate: '' as Date | string,
  reminderDays: '30,7,3,1',
  notes: '',
})

const shelfLifeText = computed(() => {
  if (!form.productionDate || !form.expiryDate) return '—'
  const p = dayjs(form.productionDate)
  const e = dayjs(form.expiryDate)
  const days = e.diff(p, 'day')
  return days > 0 ? `${days} 天` : '—'
})

async function handleSave() {
  if (!form.name.trim()) {
    ElMessage.warning('请输入商品名称')
    return
  }
  if (!form.productionDate) {
    ElMessage.warning('请选择生产日期')
    return
  }
  if (!form.expiryDate) {
    ElMessage.warning('请选择保质期至')
    return
  }

  const prodDate = dayjs(form.productionDate).format('YYYY-MM-DD')
  const expDate = dayjs(form.expiryDate).format('YYYY-MM-DD')

  if (expDate <= prodDate) {
    ElMessage.warning('过期日期必须晚于生产日期')
    return
  }

  saving.value = true
  try {
    await createProduct({
      name: form.name.trim(),
      category: form.category,
      productionDate: prodDate,
      expiryDate: expDate,
      reminderDays: form.reminderDays,
      notes: form.notes,
    })
    ElMessage.success('添加成功')
    router.push('/products')
  } catch (err: any) {
    const msg = err.response?.data?.error?.message || '添加失败'
    ElMessage.error(msg)
  } finally {
    saving.value = false
  }
}

function goBack() {
  router.back()
}

onMounted(() => {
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
.form-hint {
  font-size: 12px;
  color: var(--text-hint);
  margin-top: 4px;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--gap-sm);
  width: 100%;
}
.category-option {
  display: flex;
  align-items: center;
  gap: 6px;
}
.category-option__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}
</style>
