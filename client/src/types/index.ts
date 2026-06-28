/// <reference types="vite/client" />

// ===========================
// 商品
// ===========================
export interface Product {
  id: number
  name: string
  category: string
  productionDate: string
  expiryDate: string
  shelfLifeDays: number
  reminderDays: string
  notes: string
  createdAt: string
  updatedAt: string
}

export interface ProductFormData {
  name: string
  category: string
  productionDate: string
  expiryDate: string
  reminderDays: string
  notes: string
}

// ===========================
// 分类
// ===========================
export interface Category {
  id: number
  name: string
  color: string
}

// ===========================
// 过期状态
// ===========================
export type ExpiryStatus = 'expired' | 'critical' | 'warning' | 'caution' | 'safe'

export interface ExpiryStatusInfo {
  status: ExpiryStatus
  color: string
  label: string
  remainingDays: number
}

// ===========================
// API 响应
// ===========================
export interface ApiResponse<T = any> {
  success: boolean
  data: T
  message?: string
  error?: {
    code: string
    message: string
  }
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  total: number
  page: number
  pageSize: number
  totalPages: number
  statistics?: {
    totalCount: number
    categoryCounts: Record<string, number>
    expiryFilterCounts: Record<string, number>
  }
}

// ===========================
// 查询参数
// ===========================
export interface ProductQuery {
  search?: string
  category?: string
  status?: string
  sort?: string
  order?: 'asc' | 'desc'
  page?: number
  pageSize?: number
}

// ===========================
// 过期状态常量
// ===========================
export const EXPIRY_STATUS_MAP: Record<ExpiryStatus, { color: string; label: string }> = {
  expired:  { color: '#9E9E9E', label: '已过期' },
  critical: { color: '#F44336', label: '3天内过期' },
  warning:  { color: '#FF9800', label: '7天内过期' },
  caution:  { color: '#FFC107', label: '30天内过期' },
  safe:     { color: '#4CAF50', label: '30天后过期' },
}

// ===========================
// 预设颜色
// ===========================
export const PRESET_COLORS = [
  '#F44336', '#E91E63', '#9C27B0', '#673AB7',
  '#2196F3', '#009688', '#4CAF50', '#FF9800',
  '#795548', '#607D8B',
]
