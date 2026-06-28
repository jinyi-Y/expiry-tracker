import http from './index'
import type { ApiResponse, Category } from '@/types'

// 获取分类列表
export function getCategories() {
  return http.get<ApiResponse<Category[]>>('/categories')
}

// 添加分类
export function createCategory(data: { name: string; color: string }) {
  return http.post<ApiResponse<Category>>('/categories', data)
}

// 更新分类颜色
export function updateCategoryColor(id: number, color: string) {
  return http.put<ApiResponse<Category>>(`/categories/${id}/color`, { color })
}

// 删除分类
export function deleteCategory(id: number) {
  return http.delete<ApiResponse<null>>(`/categories/${id}`)
}
