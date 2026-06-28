<template>
  <div class="edit-product-page">
    <AppNavbar />

    <div class="page-container">
      <div class="page-header">
        <el-button circle :icon="'ArrowLeft'" @click="goBack" />
        <h2 class="page-title">编辑商品</h2>
      </div>

      <el-card shadow="never">
        <el-form
          ref="formRef"
          :model="form"
          label-position="top"
        >
          <el-form-item label="商品名称" required>
            <el-input
              v-model="form.name"
              placeholder="请输入商品名称"
              maxlength="50"
              show-word-limit
              @input="dirty = true"
            />
          </el-form-item>

          <el-form-item label="分类">
            <el-select
              v-model="form.category"
              placeholder="选择分类"
              clearable
              style="width: 100%"
              @change="dirty = true"
            >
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

          <el-form-item label="生产日期" required>
            <el-date-picker
              v-model="form.productionDate"
              type="date"
              placeholder="选择生产日期"
              style="width: 100%"
              @change="dirty = true"
            />
          </el-form-item>

          <el-form-item label="保质期至" required>
            <el-date-picker
              v-model="form.expiryDate"
              type="date"
              placeholder="选择过期日期"
              style="width: 100%"
              :disabled-date="(d: Date) => form.productionDate ? d < new Date(form.productionDate) : false"
              @change="dirty = true"
            />
          </el-form-item>

          <el-form-item label="保质期天数">
            <el-input :model-value="shelfLifeText" readonly />
          </el-form-item>

          <el-form-item label="提醒设置">
            <el-input
              v-model="form.reminderDays"
              placeholder="30,7,3,1"
              @input="dirty = true"
            />
          </el-form-item>

          <el-form-item label="备注">
            <el-input
              v-model="form.notes"
              type="textarea"
              :rows="3"
              placeholder="输入备注信息..."
              maxlength="500"
              show-word-limit
              @input="dirty = true"
            />
          </el-form-item>

          <el-form-item>
            <div class="form-actions">
              <el-button @click="goBack">取消</el-button>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存修改
              </el-button>
            </div>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import { getProductById, updateProduct } from '@/api/products'
import { useCategoryStore } from '@/stores/category'
import AppNavbar from '@/components/AppNavbar.vue'

const route = useRoute()
const router = useRouter()
const categoryStore = useCategoryStore()
const saving = ref(false)
const dirty = ref(false)
const loading = ref(false)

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
  const days = dayjs(form.expiryDate).diff(dayjs(form.productionDate), 'day')
  return days > 0 ? `${days} 天` : '—'
})

async function loadProduct() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  try {
    const res = await getProductById(id)
    const p = res.data.data
    if (p) {
      form.name = p.name
      form.category = p.category
      form.productionDate = p.productionDate
      form.expiryDate = p.expiryDate
      form.reminderDays = p.reminderDays
      form.notes = p.notes || ''
    }
  } catch {
    ElMessage.error('加载商品信息失败')
  } finally {
    loading.value = false
  }
}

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

  try {
    await ElMessageBox.confirm('确认保存修改？', '保存确认', {
      confirmButtonText: '确认保存',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }

  saving.value = true
  try {
    const id = Number(route.params.id)
    await updateProduct(id, {
      name: form.name.trim(),
      category: form.category,
      productionDate: prodDate,
      expiryDate: expDate,
      reminderDays: form.reminderDays,
      notes: form.notes,
    })
    ElMessage.success('保存成功')
    dirty.value = false
    router.push(`/products/${id}`)
  } catch (err: any) {
    const msg = err.response?.data?.error?.message || '更新失败'
    ElMessage.error(msg)
  } finally {
    saving.value = false
  }
}

function goBack() {
  if (dirty.value) {
    ElMessageBox.confirm('有未保存的更改，确定放弃吗？', '提示', {
      confirmButtonText: '放弃',
      cancelButtonText: '继续编辑',
      type: 'warning',
    }).then(() => router.back()).catch(() => {})
  } else {
    router.back()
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
