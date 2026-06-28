import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Category } from '@/types'
import { getCategories, createCategory, updateCategoryColor, deleteCategory } from '@/api/categories'

export const useCategoryStore = defineStore('category', () => {
  // ===========================
  // State
  // ===========================
  const categories = ref<Category[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // ===========================
  // Actions
  // ===========================
  async function fetchCategories() {
    loading.value = true
    error.value = null
    try {
      const res = await getCategories()
      categories.value = res.data.data
    } catch (err: any) {
      error.value = err.response?.data?.error?.message || '获取分类列表失败'
      console.error('[categoryStore] 获取分类列表失败:', err)
    } finally {
      loading.value = false
    }
  }

  async function addCategory(name: string, color: string): Promise<boolean> {
    try {
      const res = await createCategory({ name, color })
      categories.value.push(res.data.data)
      return true
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || '添加分类失败'
      console.error('[categoryStore] 添加分类失败:', err)
      error.value = msg
      return false
    }
  }

  async function changeColor(id: number, color: string): Promise<boolean> {
    try {
      await updateCategoryColor(id, color)
      const cat = categories.value.find((c) => c.id === id)
      if (cat) cat.color = color
      return true
    } catch (err: any) {
      console.error('[categoryStore] 更新分类颜色失败:', err)
      return false
    }
  }

  async function removeCategory(id: number): Promise<boolean> {
    try {
      await deleteCategory(id)
      categories.value = categories.value.filter((c) => c.id !== id)
      return true
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || '删除分类失败'
      console.error('[categoryStore] 删除分类失败:', err)
      error.value = msg
      return false
    }
  }

  return {
    categories,
    loading,
    error,
    fetchCategories,
    addCategory,
    changeColor,
    removeCategory,
  }
})
