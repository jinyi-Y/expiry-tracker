<template>
  <div class="category-page">
    <AppNavbar />

    <div class="page-container">
      <div class="page-header">
        <el-button circle :icon="'ArrowLeft'" @click="$router.back()" />
        <h2 class="page-title">分类管理</h2>
        <div style="flex: 1" />
        <el-button type="primary" :icon="'Plus'" @click="showAddDialog = true">
          添加分类
        </el-button>
      </div>

      <!-- 加载状态 -->
      <div v-if="store.loading">
        <el-skeleton :rows="3" animated />
      </div>

      <!-- 分类列表 -->
      <el-card v-else shadow="never">
        <template v-if="store.categories.length === 0">
          <el-empty description="暂无分类" :image-size="80" />
        </template>

        <div v-else class="category-page__list">
          <div
            v-for="cat in store.categories"
            :key="cat.id"
            class="category-page__item"
          >
            <div class="category-page__item-left">
              <span
                class="category-page__color"
                :style="{ backgroundColor: cat.color }"
              ></span>
              <span class="category-page__name">{{ cat.name }}</span>
            </div>
            <div class="category-page__item-right">
              <!-- 颜色选择器 -->
              <div class="category-page__colors">
                <span
                  v-for="c in presetColors"
                  :key="c"
                  class="category-page__color-dot"
                  :class="{ active: cat.color === c }"
                  :style="{ backgroundColor: c }"
                  @click="changeColor(cat.id, c)"
                ></span>
              </div>
              <el-button
                type="danger"
                size="small"
                text
                @click="confirmDelete(cat.id, cat.name)"
              >
                删除
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 添加分类对话框 -->
    <el-dialog v-model="showAddDialog" title="添加分类" width="400px">
      <el-form label-position="top">
        <el-form-item label="分类名称" required>
          <el-input v-model="newCategoryName" placeholder="请输入分类名称" maxlength="50" />
        </el-form-item>
        <el-form-item label="颜色">
          <div class="category-page__color-picker">
            <span
              v-for="c in presetColors"
              :key="c"
              class="category-page__color-dot category-page__color-dot--large"
              :class="{ active: newCategoryColor === c }"
              :style="{ backgroundColor: c }"
              @click="newCategoryColor = c"
            ></span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button
          type="primary"
          :loading="adding"
          :disabled="!newCategoryName.trim()"
          @click="addCategory"
        >
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { PRESET_COLORS } from '@/types'
import { useCategoryStore } from '@/stores/category'
import AppNavbar from '@/components/AppNavbar.vue'

const store = useCategoryStore()

const showAddDialog = ref(false)
const newCategoryName = ref('')
const newCategoryColor = ref('#4CAF50')
const adding = ref(false)
const presetColors = PRESET_COLORS

async function addCategory() {
  if (!newCategoryName.value.trim()) return
  adding.value = true
  const ok = await store.addCategory(newCategoryName.value.trim(), newCategoryColor.value)
  adding.value = false
  if (ok) {
    ElMessage.success('添加成功')
    showAddDialog.value = false
    newCategoryName.value = ''
    newCategoryColor.value = '#4CAF50'
  } else {
    ElMessage.error(store.error || '添加失败')
  }
}

async function changeColor(id: number, color: string) {
  const ok = await store.changeColor(id, color)
  if (!ok) {
    ElMessage.error('颜色更新失败')
  }
}

async function confirmDelete(id: number, name: string) {
  try {
    await ElMessageBox.confirm(
      `删除分类"${name}"后，相关商品的分类字段将置为空。确认删除？`,
      '删除确认',
      { confirmButtonText: '确认删除', cancelButtonText: '取消', type: 'warning' },
    )
    const ok = await store.removeCategory(id)
    if (ok) {
      ElMessage.success('删除成功')
    } else {
      ElMessage.error(store.error || '删除失败')
    }
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  store.fetchCategories()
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
.category-page__list {
  display: flex;
  flex-direction: column;
  gap: var(--gap-xs);
}
.category-page__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--gap-sm) var(--gap-md);
  border-radius: var(--radius-sm);
  background: var(--bg-page);
}
.category-page__item-left {
  display: flex;
  align-items: center;
  gap: var(--gap-sm);
}
.category-page__color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  flex-shrink: 0;
}
.category-page__name {
  font-size: 15px;
  color: var(--text-primary);
}
.category-page__item-right {
  display: flex;
  align-items: center;
  gap: var(--gap-md);
}
.category-page__colors {
  display: flex;
  gap: 4px;
}
.category-page__color-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.15s;
}
.category-page__color-dot.active {
  border-color: var(--text-primary);
  box-shadow: 0 0 0 2px rgba(0,0,0,0.15);
}
.category-page__color-dot--large {
  width: 28px;
  height: 28px;
}
.category-page__color-picker {
  display: flex;
  gap: var(--gap-xs);
  flex-wrap: wrap;
}
</style>
