import http from './index'
import type { ApiResponse } from '@/types'

// 获取偏好
export function getPreference(key: string) {
  return http.get<ApiResponse<{ key: string; value: string | null }>>(`/preferences/${key}`)
}

// 保存偏好
export function savePreference(key: string, value: string) {
  return http.put<ApiResponse<null>>(`/preferences/${key}`, { value })
}
