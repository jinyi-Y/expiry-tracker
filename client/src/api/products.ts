import http from './index'
import type { ApiResponse, PaginatedResponse, Product, ProductFormData, ProductQuery } from '@/types'

// 获取商品列表
export function getProducts(params: ProductQuery = {}) {
  return http.get<PaginatedResponse<Product>>('/products', { params })
}

// 获取单个商品
export function getProductById(id: number) {
  return http.get<ApiResponse<Product>>(`/products/${id}`)
}

// 添加商品
export function createProduct(data: ProductFormData) {
  return http.post<ApiResponse<Product>>('/products', data)
}

// 更新商品
export function updateProduct(id: number, data: Partial<ProductFormData>) {
  return http.put<ApiResponse<Product>>(`/products/${id}`, data)
}

// 删除商品
export function deleteProduct(id: number) {
  return http.delete<ApiResponse<null>>(`/products/${id}`)
}

// 即将过期提醒
export function getUpcomingReminders() {
  return http.get<ApiResponse<Product[]>>('/products/reminders/upcoming')
}
