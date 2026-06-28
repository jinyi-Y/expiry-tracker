// BigInt JSON 序列化修复（Prisma BigInt ID 需要）
;(BigInt.prototype as any).toJSON = function () {
  return Number(this)
}

import app from './app'
import { prisma } from './lib/prisma'
import cron from 'node-cron'
import dayjs from 'dayjs'

const PORT = process.env.PORT || 3000

async function main() {
  // 连接数据库
  try {
    await prisma.$connect()
    console.log('[server] 数据库连接成功')
  } catch (err: any) {
    console.error('[server] 数据库连接失败，请检查 MySQL 是否运行以及 .env 中 DATABASE_URL 配置')
    console.error('[server] 错误详情:', err.message)
    process.exit(1)
  }

  // 启动 HTTP 服务
  app.listen(PORT, () => {
    console.log(`[server] 保质期提醒系统后端已启动: http://localhost:${PORT}`)
    console.log(`[server] API Base: http://localhost:${PORT}/api`)
  })

  // 注册定时提醒任务
  const cronExpression = process.env.REMINDER_CRON || '0 9 * * *'
  cron.schedule(cronExpression, async () => {
    console.log(`[cron] 定时提醒检查触发 (${new Date().toLocaleString()})`)

    try {
      const now = dayjs()
      const products = await prisma.product.findMany({
        where: { expiryDate: { gte: now.startOf('day').toDate() } },
        orderBy: { expiryDate: 'asc' },
      })

      // 筛选 reminderDays 匹配剩余天数的商品
      const matched = products.filter((p) => {
        const remaining = dayjs(p.expiryDate).diff(now, 'day')
        if (remaining < 0) return false
        const days = p.reminderDays.split(',').map(Number)
        return days.includes(remaining)
      })

      if (matched.length === 0) {
        console.log('[cron] 无即将到期商品')
      } else {
        console.log(`[cron] 发现 ${matched.length} 个商品需要提醒:`)
        for (const p of matched) {
          const remaining = dayjs(p.expiryDate).diff(now, 'day')
          console.log(`  - ${p.name} | 到期日: ${dayjs(p.expiryDate).format('YYYY-MM-DD')} | 剩余 ${remaining} 天`)
        }
      }
    } catch (err: any) {
      console.error('[cron] 定时提醒检查失败:', err.message)
    }
  })
  console.log(`[server] 定时提醒已注册: "${cronExpression}"`)
}

// 优雅关闭
process.on('SIGINT', async () => {
  console.log('[server] 正在关闭...')
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.log('[server] 正在关闭...')
  await prisma.$disconnect()
  process.exit(0)
})

main()
