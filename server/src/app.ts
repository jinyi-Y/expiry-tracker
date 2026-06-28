import express from 'express'
import cors from 'cors'
import { productRouter } from './routes/products'
import { categoryRouter } from './routes/categories'
import { preferenceRouter } from './routes/preferences'
import { errorHandler } from './middleware/errorHandler'
import { prisma } from './lib/prisma'

const app = express()

// 基础中间件
app.use(cors())
app.use(express.json())

// 路由
app.use('/api/products', productRouter)
app.use('/api/categories', categoryRouter)
app.use('/api/preferences', preferenceRouter)

// 健康检查（含数据库状态）
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$executeRaw`SELECT 1`
    res.json({ success: true, data: { status: 'ok', db: 'connected' } })
  } catch {
    res.status(503).json({ success: true, data: { status: 'error', db: 'disconnected' } })
  }
})

// 错误处理
app.use(errorHandler)

export default app
