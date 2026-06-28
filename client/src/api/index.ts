import axios from 'axios'
import type { ApiResponse } from '@/types'

const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// 响应拦截器
http.interceptors.response.use(
  (res) => res,
  (error) => {
    const message = error.response?.data?.error?.message || '网络错误'
    console.error('[API Error]', message)
    return Promise.reject(error)
  },
)

export default http
